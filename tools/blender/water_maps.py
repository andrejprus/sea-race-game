"""Procedural detail maps for the dynamic sea shader.

Run from any directory (no GPU, no network, no external assets):

    blender -b --factory-startup --python-exit-code 1 -P tools/blender/water_maps.py

Writes tools/blender/out/{ripple,chop,foam,foam2,wet,spray}.png and water-maps.js.
Packs a single offline runtime tile into assets/materials/sea-detail.js.
Chop comes from Blender's Ocean modifier; the spray atlas is real Blender
geometry (bmesh) sampled with BVH ray casts. Ripple, foam, caustic and wetness
fields are numpy running inside Blender.

Row 0 of every map is v = 0: upload without UNPACK_FLIP_Y.
"""

import base64
import json
import struct
import zlib
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise as mnoise
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parent / "out"


def rng(seed):
    return np.random.default_rng(seed)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def to_byte(x):
    return np.clip(np.rint(x), 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- periodic noise
def wavenumbers(n):
    k = np.fft.fftfreq(n, 1.0 / n)  # integer cycles per tile: periodic by design
    return np.meshgrid(k, k)  # kx varies along columns, ky along rows


def band_noise(n, seed, kmin, kmax, power):
    """Unit-variance periodic noise with energy between kmin and kmax."""
    kx, ky = wavenumbers(n)
    k = np.hypot(kx, ky)
    amp = np.zeros_like(k)
    live = k > 0
    amp[live] = k[live] ** -power
    amp *= smoothstep(kmin * 0.7, kmin * 1.15, k) * np.exp(-((k / kmax) ** 4))
    spectrum = np.fft.fft2(rng(seed).standard_normal((n, n))) * amp
    field = np.fft.ifft2(spectrum).real
    return field / field.std()


# ---------------------------------------------------------------- wave slope maps
def slope_map(h, kmin, sharpen, rms_slope):
    """Periodic height grid to (RGB bytes, decode info)."""
    n = len(h)
    kx, ky = wavenumbers(n)
    k = np.hypot(kx, ky)
    # Waves longer than 1/kmin of the tile would make the repeat obvious.
    h = np.fft.ifft2(np.fft.fft2(h) * smoothstep(kmin * 0.6, kmin * 1.3, k)).real
    h /= h.std()
    # Second-order Stokes term: peaked crests and flat troughs.
    h = h + sharpen * (h * h - 1.0)
    H = np.fft.fft2(h)
    H *= np.exp(-((k / (n * 0.36)) ** 8))  # keep the doubled band below Nyquist
    H[0, 0] = 0
    H[n // 2, :] = 0
    H[:, n // 2] = 0
    h = np.fft.ifft2(H).real
    # Slopes in height units per tile.
    sx = np.fft.ifft2(H * (2j * np.pi * kx)).real
    sy = np.fft.ifft2(H * (2j * np.pi * ky)).real
    return encode_slopes(h, sx, sy, rms_slope / np.sqrt(np.mean(sx * sx + sy * sy)))


def encode_slopes(h, sx, sy, gain):
    sx, sy, h = sx * gain, sy * gain, h * gain  # height in tile lengths
    scale = float(np.quantile(np.abs(np.stack((sx, sy))), 0.999))
    hscale = float(np.abs(h).max())
    rgb = np.stack(
        (
            to_byte(128 + 127 * sx / scale),
            to_byte(128 + 127 * sy / scale),
            to_byte(128 + 8 * np.rint(127 / 8 * h / hscale)),  # 5 bits: smaller PNG
        ),
        axis=-1,
    )
    return rgb, {"slopeScale": round(scale, 5), "heightScale": round(hscale, 6)}


def ripple_height(n, seed, kpeak=14, kmax=52, spread=4):
    """Directional capillary spectrum, wind along +u."""
    kx, ky = wavenumbers(n)
    k = np.hypot(kx, ky)
    safe = np.where(k > 0, k, 1.0)
    # Mostly downwind, with a small isotropic floor so crests stay short.
    directional = 0.06 + np.abs(kx / safe) ** spread
    amp = np.where(k > 0, safe ** -2.1, 0.0)
    amp *= smoothstep(4.0, kpeak, k) * np.exp(-((k / kmax) ** 2)) * np.sqrt(directional)
    return np.fft.ifft2(np.fft.fft2(rng(seed).standard_normal((n, n))) * amp).real


def ocean_height(metres, seed):
    """One periodic tile of Blender's Ocean modifier, 256 x 256 heights."""
    mesh = bpy.data.meshes.new("ocean")
    holder = bpy.data.objects.new("ocean", mesh)
    bpy.context.scene.collection.objects.link(holder)
    ocean = holder.modifiers.new("ocean", "OCEAN")
    ocean.geometry_mode = "GENERATE"
    ocean.resolution = ocean.viewport_resolution = 16  # 16^2 cells per side
    ocean.spatial_size = metres
    ocean.size = 1.0
    ocean.wind_velocity = 7.0
    ocean.wave_alignment = 0.45  # 0..1: short crests, still mostly downwind
    ocean.wave_direction = 0.0  # +x, which becomes +u
    ocean.wave_scale_min = 0.02
    ocean.damping = 0.5
    ocean.choppiness = 0.0  # keep vertices on the grid; sharpened afterwards
    ocean.random_seed = seed
    ocean.time = 1.0
    evaluated = holder.evaluated_get(bpy.context.evaluated_depsgraph_get())
    result = evaluated.to_mesh()
    co = np.empty(len(result.vertices) * 3, np.float32)
    result.vertices.foreach_get("co", co)
    evaluated.to_mesh_clear()
    bpy.data.objects.remove(holder)
    grid = co[2::3].reshape(257, 257).astype(float)
    assert np.array_equal(grid[0], grid[-1]) and np.array_equal(grid[:, 0], grid[:, -1])
    return grid[:-1, :-1]


# ---------------------------------------------------------------- foam
def worley(u, v, cells, seed):
    """Periodic F1, F2 (in cell units) and the random id of the nearest point."""
    r = rng(seed)
    px = r.random((cells, cells))
    py = r.random((cells, cells))
    ident = r.random((cells, cells))
    x, y = u * cells, v * cells
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
    f1 = np.full(u.shape, 9.0)
    f2 = np.full(u.shape, 9.0)
    near = np.zeros(u.shape)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            cx, cy = ix + dx, iy + dy
            wx, wy = cx % cells, cy % cells
            d = np.hypot(cx + px[wy, wx] - x, cy + py[wy, wx] - y)
            closer = d < f1
            f2 = np.where(closer, f1, np.minimum(f2, d))
            near = np.where(closer, ident[wy, wx], near)
            f1 = np.where(closer, d, f1)
    return f1, f2, near


def rank(field):
    """Histogram-equalise to a uniform 0..1 distribution."""
    order = np.argsort(field, axis=None, kind="stable")
    out = np.empty(field.size)
    out[order] = np.linspace(0.0, 1.0, field.size)
    return out.reshape(field.shape)


def foam_fields(n):
    g = (np.arange(n) + 0.5) / n
    u, v = np.meshgrid(g, g)
    warp_u = band_noise(n, 11, 3, 14, 1.6)
    warp_v = band_noise(n, 12, 3, 14, 1.6)
    fine_u = band_noise(n, 13, 16, 60, 1.2)
    fine_v = band_noise(n, 14, 16, 60, 1.2)
    uu = u + 0.008 * warp_u + 0.0022 * fine_u
    vv = v + 0.008 * warp_v + 0.0022 * fine_v

    # Thin films between round holes at three bubble-cluster sizes.
    clumps = band_noise(n, 31, 3, 11, 1.4)
    films = []
    for cells, seed, width in ((11, 21, 0.20), (25, 22, 0.25), (55, 23, 0.34)):
        f1, f2, ident = worley(uu, vv, cells, seed)
        # Uneven thickness stops the net reading as a clean Voronoi; the
        # F1 term rounds the holes that sit inside each cell.
        w = width * (0.5 + ident)
        wall = np.exp(-(((f2 - f1) / w) ** 2))
        films.append(np.maximum(wall, smoothstep(0.42, 0.85, f1)))
    torn = band_noise(n, 32, 12, 70, 1.0)
    density = (
        np.maximum(films[0], 0.82 * films[1])
        + 0.30 * films[2]
        + 0.20 * clumps
        + 0.05 * torn
    )
    lace = rank(density)

    # Individual bubbles: bright rims with a small glint, two sizes.
    bubbles = np.zeros((n, n))
    for cells, seed, weight in ((38, 41, 1.0), (83, 42, 0.72)):
        f1, _, ident = worley(u + 0.0006 * fine_u, v + 0.0006 * fine_v, cells, seed)
        radius = 0.20 + 0.34 * ident ** 2
        d = f1 / radius
        rim = np.exp(-(((d - 0.82) / 0.19) ** 2))
        dome = np.clip(1.0 - d * d, 0.0, 1.0)
        present = (ident > 0.18).astype(float)
        bubbles = np.maximum(bubbles, weight * present * (rim * 0.9 + dome * 0.25))
    return lace, np.clip(bubbles, 0, 1)


def extra_foam_fields(n):
    """Wind streaks, churned aeration and a dissolve order for ageing foam."""
    g = (np.arange(n) + 0.5) / n
    u, v = np.meshgrid(g, g)
    wu = u + 0.012 * band_noise(n, 61, 3, 16, 1.5)
    wv = v + 0.012 * band_noise(n, 62, 3, 16, 1.5)

    # Windrows: long along +u, narrow across.
    kx, ky = wavenumbers(n)
    amp = np.exp(-((kx / 5.0) ** 2)) * smoothstep(3, 9, np.abs(ky)) * np.exp(-((ky / 34.0) ** 2))
    lines = np.fft.ifft2(np.fft.fft2(rng(63).standard_normal((n, n))) * amp).real
    lines /= lines.std()
    flecks = band_noise(n, 64, 24, 80, 0.6)
    f1, f2, _ = worley(wu, wv, 30, 65)
    streaks = rank(lines + 0.18 * flecks + 0.45 * np.exp(-(((f2 - f1) / 0.3) ** 2)))

    # Packed bubbles of prop wash and landings.
    a, _, _ = worley(wu, wv, 24, 66)
    b, _, _ = worley(wu, wv, 57, 67)
    churn = rank(0.8 * band_noise(n, 68, 3, 18, 1.3) - 1.7 * a - 1.2 * b)

    # Threshold B against foam age: round holes open first and then merge.
    c, _, _ = worley(wu, wv, 13, 69)
    d, _, _ = worley(wu, wv, 31, 70)
    dissolve = rank(c + 0.55 * d + 0.16 * band_noise(n, 71, 4, 40, 1.0))
    return streaks, churn, dissolve


def wetness_field(n):
    """Beads and run-off trails for wet hulls, clothing and the camera lens."""
    g = (np.arange(n) + 0.5) / n
    u, v = np.meshgrid(g, g)
    height = np.zeros((n, n))  # tile lengths
    cover = np.zeros((n, n))

    def wrapped(a):
        return (a + 0.5) % 1.0 - 0.5

    def bead(cx, cy, radius, stretch):
        nonlocal height, cover
        du, dv = wrapped(u - cx), wrapped(v - cy)
        angle = np.arctan2(dv, du)
        outline = radius * (1 + 0.09 * np.sin(3 * angle + cx * 40))
        d2 = (du / outline) ** 2 + (dv / (outline * stretch)) ** 2
        cap = np.sqrt(np.clip(1 - d2, 0, 1))
        height = np.maximum(height, cap * radius * 0.45)
        cover = np.maximum(cover, np.where(cap > 0, 0.35 + 0.65 * cap, 0))

    r = rng(81)
    for count, low, high in ((11, 0.028, 0.045), (60, 0.012, 0.024), (330, 0.0045, 0.010)):
        for _ in range(count):
            bead(r.random(), r.random(), low + (high - low) * r.random(), 1.0 + 0.25 * r.random())
    # Runs flow towards +v: a thinning trail behind a heavy head.
    for _ in range(7):
        x0, head, length = r.random(), r.random(), 0.18 + 0.3 * r.random()
        width = 0.006 + 0.006 * r.random()
        behind = (head - v) % 1.0  # 0 at the head, growing up the trail
        path = x0 + 0.010 * np.sin(2 * np.pi * (2 * v + r.random())) + 0.004 * np.sin(
            2 * np.pi * (7 * v + r.random())
        )
        fade = np.clip(1 - behind / length, 0, 1)
        across = wrapped(u - path) / (width * (0.35 + 0.65 * fade) + 1e-6)
        trail = np.sqrt(np.clip(1 - across * across, 0, 1)) * fade
        height = np.maximum(height, trail * width * 0.22)
        cover = np.maximum(cover, np.where(trail > 0, 0.08 + 0.22 * trail, 0))
        bead(float(path[int(head * n) % n, 0]), head, width * 1.7, 1.45)

    soft = (2 * height + np.roll(height, 1, 0) + np.roll(height, -1, 0)
            + np.roll(height, 1, 1) + np.roll(height, -1, 1)) / 6
    sx = (np.roll(soft, -1, 1) - np.roll(soft, 1, 1)) * n / 2
    sy = (np.roll(soft, -1, 0) - np.roll(soft, 1, 0)) * n / 2
    scale = float(np.quantile(np.abs(np.stack((sx, sy)))[np.stack((cover, cover)) > 0], 0.99))
    rgb = np.stack(
        (to_byte(128 + 127 * sx / scale), to_byte(128 + 127 * sy / scale), to_byte(255 * cover)),
        axis=-1,
    )
    return rgb, round(scale, 5)


# ---------------------------------------------------------------- caustics
def caustic_field(n, photons_per_side=2048):
    """Refract a dense parallel photon grid through a periodic surface."""
    m = 512
    kx, ky = wavenumbers(m)
    k = np.hypot(kx, ky)
    safe = np.where(k > 0, k, 1.0)
    amp = np.where(k > 0, safe ** -2.0, 0.0)
    amp *= smoothstep(2.5, 5.0, k) * np.exp(-((k / 11.0) ** 4))
    H = np.fft.fft2(rng(51).standard_normal((m, m))) * amp
    sx = np.fft.ifft2(H * (2j * np.pi * kx)).real
    sy = np.fft.ifft2(H * (2j * np.pi * ky)).real
    curvature = np.fft.ifft2(H * (-((2 * np.pi * k) ** 2))).real
    depth = 1.15 / curvature.std()  # focal distance: sharp, connected filaments

    def sample(field, x, y):
        x0 = np.floor(x).astype(int)
        y0 = np.floor(y).astype(int)
        fx, fy = x - x0, y - y0
        x0 %= m
        y0 %= m
        x1, y1 = (x0 + 1) % m, (y0 + 1) % m
        return (field[y0, x0] * (1 - fx) + field[y0, x1] * fx) * (1 - fy) + (
            field[y1, x0] * (1 - fx) + field[y1, x1] * fx
        ) * fy

    g = (np.arange(photons_per_side) + 0.5) / photons_per_side
    light = np.zeros(n * n)
    jitter = rng(52)
    for row in np.array_split(g, 16):
        u, v = np.meshgrid(g, row)
        u = u + (jitter.random(u.shape) - 0.5) / photons_per_side
        v = v + (jitter.random(v.shape) - 0.5) / photons_per_side
        du = depth * sample(sx, u * m, v * m)
        dv = depth * sample(sy, u * m, v * m)
        x = ((u + du) % 1.0) * n - 0.5
        y = ((v + dv) % 1.0) * n - 0.5
        x0 = np.floor(x).astype(int)
        y0 = np.floor(y).astype(int)
        fx, fy = (x - x0).ravel(), (y - y0).ravel()
        x0 = x0.ravel()
        y0 = y0.ravel()
        for ox, oy, w in (
            (0, 0, (1 - fx) * (1 - fy)),
            (1, 0, fx * (1 - fy)),
            (0, 1, (1 - fx) * fy),
            (1, 1, fx * fy),
        ):
            index = ((y0 + oy) % n) * n + (x0 + ox) % n
            light += np.bincount(index, weights=w, minlength=n * n)
    light = light.reshape(n, n)
    light /= light.mean()
    soft = (
        4 * light
        + 2 * (np.roll(light, 1, 0) + np.roll(light, -1, 0))
        + 2 * (np.roll(light, 1, 1) + np.roll(light, -1, 1))
        + np.roll(light, (1, 1), (0, 1))
        + np.roll(light, (1, -1), (0, 1))
        + np.roll(light, (-1, 1), (0, 1))
        + np.roll(light, (-1, -1), (0, 1))
    ) / 16
    return soft


# ---------------------------------------------------------------- spray atlas
CELL, GRID, SUPER, GUTTER = 64, 4, 4, 4


def add_blob(bm, centre, radius, stretch=(1, 1, 1), angle=0.0, wobble=0.0, seed=0, tail=0.0):
    """A deformed icosphere. `stretch` acts in the local frame, +y = travel."""
    made = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    turn = Matrix.Rotation(angle, 3, "Z")
    offset = Vector((seed * 1.73, seed * 0.91, seed * 2.37))
    for vert in made["verts"]:
        p = vert.co.copy()
        bumps = 1.0 + wobble * mnoise.noise(p * 1.6 + offset)
        q = Vector((p.x * stretch[0], p.y * stretch[1], p.z * stretch[2])) * radius * bumps
        if tail and p.y < 0:  # teardrop: pull the back into a thread
            t = -p.y
            q.y -= tail * radius * t ** 3
            q.x *= 1.0 - 0.55 * t * t
            q.z *= 1.0 - 0.55 * t * t
        vert.co = turn @ q + Vector((centre[0], centre[1], 0.0))


def sprite_mesh(kind, index):
    """Build one sprite inside the unit square [-1, 1]^2."""
    r = rng(700 + kind * 10 + index)
    bm = bmesh.new()
    if kind == 0:  # single drops, progressively more shaken
        squash = 0.92 - 0.05 * index
        add_blob(bm, (0, 0), 0.58, (squash, 1.0, squash), r.random() * 0.5, 0.10 + 0.11 * index, index)
        for _ in range(index):
            a = r.random() * 6.283
            add_blob(bm, (0.72 * np.cos(a), 0.72 * np.sin(a)), 0.06 + 0.05 * r.random())
    elif kind == 1:  # motion streaks along +v
        long = 2.2 + 0.55 * index
        add_blob(
            bm, (0, 0.30), 0.21 - 0.02 * index, (1.0, 1.25, 1.0),
            0.0, 0.16, index + 5, tail=long,
        )
        for i in range(2 + index):
            y = -0.2 - 0.75 * r.random()
            add_blob(bm, (0.30 * (r.random() - 0.5), y), 0.035 + 0.035 * r.random(), (0.8, 1.9, 0.8))
    elif kind == 2:  # torn ligaments breaking into drops
        angle = (r.random() - 0.5) * 0.7
        axis = np.array((-np.sin(angle), np.cos(angle)))
        side = np.array((axis[1], -axis[0]))
        bend = 0.22 * (r.random() - 0.5)
        steps = 26 + index * 3
        for i in range(steps):
            t = i / (steps - 1) * 2 - 1
            if abs(t - (r.random() - 0.5)) < 0.06 * index:
                continue  # gaps grow with the variant: breakup
            c = axis * t * 0.66 + side * (bend * (1 - t * t) * 2 + 0.035 * np.sin(t * 9 + index))
            thick = 0.035 + 0.075 * max(0.0, mnoise.noise(Vector((t * 3.1, index * 4.2, 0.5))) + 0.45)
            add_blob(bm, c, thick, (0.85, 1.7, 0.85), angle, 0.25, i)
        for _ in range(9 + 4 * index):
            c = axis * (r.random() * 1.6 - 0.8) + side * r.normal(0, 0.22)
            c = np.clip(c, -0.82, 0.82)
            add_blob(bm, c, 0.022 + 0.07 * r.random() ** 2, (1, 1.3, 1), angle, 0.2, index)
    else:  # fine spray: many droplets, denser towards the middle
        for i in range(150 + 90 * index):
            c = np.clip(r.normal(0, 0.27 + 0.035 * index, 2), -0.84, 0.84)
            add_blob(bm, c, 0.009 + 0.035 * r.random() ** 3, (1, 1.5, 1), r.normal(0, 0.25))
    return bm


def render_sprite(kind, index):
    """Orthographic ray cast of the mesh: coverage, light and thickness."""
    bm = sprite_mesh(kind, index)
    bm.normal_update()
    bm.verts.index_update()
    corners = [v.co.copy() for v in bm.verts]
    normals = [v.normal.copy() for v in bm.verts]
    faces = [tuple(v.index for v in f.verts) for f in bm.faces]
    tree = BVHTree.FromPolygons(corners, faces, all_triangles=True)

    def smooth_normal(point, face):
        a, b, c = faces[face]
        e0, e1 = corners[b] - corners[a], corners[c] - corners[a]
        d = point - corners[a]
        d00, d01, d11 = e0.dot(e0), e0.dot(e1), e1.dot(e1)
        d20, d21 = d.dot(e0), d.dot(e1)
        area = d00 * d11 - d01 * d01
        if area == 0:
            return normals[a]
        s = (d11 * d20 - d01 * d21) / area
        t = (d00 * d21 - d01 * d20) / area
        return normals[a] * (1 - s - t) + normals[b] * s + normals[c] * t

    size = CELL * SUPER
    inner = (CELL - 2 * GUTTER) / CELL
    cover = np.zeros((size, size))
    light = np.zeros((size, size))
    thick = np.zeros((size, size))
    sun = Vector((-0.45, 0.60, 0.66)).normalized()
    half = (sun + Vector((0, 0, 1))).normalized()
    down, up = Vector((0, 0, -1)), Vector((0, 0, 1))
    for j in range(size):
        y = ((j + 0.5) / size * 2 - 1) / inner
        if abs(y) > 1:
            continue
        for i in range(size):
            x = ((i + 0.5) / size * 2 - 1) / inner
            if abs(x) > 1:
                continue
            front, _, face, _ = tree.ray_cast(Vector((x, y, 4)), down)
            if front is None:
                continue
            back, _, _, _ = tree.ray_cast(Vector((x, y, -4)), up)
            normal = smooth_normal(front, face).normalized()
            if normal.z < 0:
                normal = -normal
            rim = (1.0 - normal.z) ** 2
            spec = max(0.0, normal.dot(half)) ** 40
            # Light focused through the drop onto its far side.
            through = max(0.0, normal.dot(Vector((0.45, -0.60, 0.66)).normalized())) ** 9
            cover[j, i] = 1.0
            light[j, i] = min(1.0, 0.46 + 0.54 * rim + 0.95 * spec + 0.45 * through)
            thick[j, i] = (front.z - back.z) if back is not None else 0.0
    bm.free()

    def down_sample(a):
        return a.reshape(CELL, SUPER, CELL, SUPER).mean(axis=(1, 3))

    alpha = down_sample(cover)
    weight = np.maximum(alpha, 1e-6)
    shade = down_sample(light * cover) / weight
    depth = down_sample(thick) / weight
    if thick.max() > 0:
        depth = np.sqrt(np.clip(depth / np.quantile(thick[thick > 0], 0.98), 0, 1))
    if kind == 3:  # unresolved mist around the droplets
        f = np.fft.fftfreq(CELL)
        blur = np.exp(-2 * (np.pi * 3.5) ** 2 * (f[None, :] ** 2 + f[:, None] ** 2))  # 3.5 px gaussian
        halo = np.fft.ifft2(np.fft.fft2(alpha) * blur).real
        halo = np.clip(halo * 1.3, 0, 0.5)
        # Radial fade so no square cell edge shows.
        axis = (np.arange(CELL) + 0.5) / CELL * 2 - 1
        radius = np.hypot(axis[None, :], axis[:, None])
        halo *= 1 - smoothstep(0.55, 0.86, radius)
        only = halo > alpha
        shade = np.where(only, 0.6, shade)
        depth = np.where(only, halo * 0.3, depth)
        alpha = np.maximum(alpha, halo)
    shade = np.where(alpha > 0, shade, 0.0)
    depth = np.where(alpha > 0, depth, 0.0)
    return np.stack((alpha, shade, depth), axis=-1)


def spray_atlas():
    atlas = np.zeros((CELL * GRID, CELL * GRID, 3))
    for kind in range(GRID):
        for index in range(GRID):
            atlas[kind * CELL:(kind + 1) * CELL, index * CELL:(index + 1) * CELL] = render_sprite(kind, index)
    return to_byte(atlas * 255)


# ---------------------------------------------------------------- output
def png(rgb):
    """8-bit RGB PNG with per-row adaptive filtering and no colour chunks."""
    h, w, _ = rgb.shape
    raw = rgb.astype(np.int16)
    left = np.zeros_like(raw)
    left[:, 1:] = raw[:, :-1]
    above = np.zeros_like(raw)
    above[1:] = raw[:-1]
    corner = np.zeros_like(raw)
    corner[1:, 1:] = raw[:-1, :-1]
    p = left + above - corner
    pa, pb, pc = np.abs(p - left), np.abs(p - above), np.abs(p - corner)
    paeth = np.where((pa <= pb) & (pa <= pc), left, np.where(pb <= pc, above, corner))
    options = np.stack(
        [(raw - guess).astype(np.uint8).reshape(h, w * 3)
         for guess in (0, left, above, (left + above) // 2, paeth)]
    )
    cost = np.abs(options.view(np.int8).astype(np.int32)).sum(axis=2)
    choice = cost.argmin(axis=0)
    body = b"".join(bytes([choice[y]]) + options[choice[y], y].tobytes() for y in range(h))

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(body, 9))
        + chunk(b"IEND", b"")
    )


def build():
    maps = {}
    slopes = "R=dh/du G=dh/dv B=height"
    rgb, info = slope_map(ripple_height(256, 101), kmin=7, sharpen=0.10, rms_slope=0.22)
    maps["ripple"] = (rgb, {"tileMetres": 2.6, "channels": slopes, "repeat": True, **info})
    rgb, info = slope_map(ocean_height(11, 202), kmin=4, sharpen=0.14, rms_slope=0.30)
    maps["chop"] = (rgb, {"tileMetres": 11, "channels": slopes, "repeat": True, **info})

    lace, bubbles = foam_fields(512)
    caustic = caustic_field(512)
    def levels(c, steps):  # fewer significant bits: much smaller PNG
        return to_byte(np.rint(np.clip(c, 0, 1) * steps) * 255 / steps)

    foam = np.stack((levels(lace, 31), levels(bubbles, 15), levels(caustic / 4, 63)), axis=-1)
    maps["foam"] = (
        foam,
        {"tileMetres": 6.0, "channels": "R=lace (uniform histogram) G=bubbles B=caustic/4", "repeat": True},
    )
    extra = np.stack(
        [levels(c, 31) for c in extra_foam_fields(256)], axis=-1
    )
    maps["foam2"] = (
        extra,
        {"tileMetres": 5.0, "channels": "R=wind streaks G=churn B=dissolve order (all uniform)", "repeat": True},
    )
    rgb, scale = wetness_field(256)
    maps["wet"] = (
        rgb,
        {"channels": "R=dh/du G=dh/dv B=water cover (runs < 0.3 < beads)", "slopeScale": scale, "repeat": True},
    )
    maps["spray"] = (
        spray_atlas(),
        {
            "cells": GRID,
            "gutter": GUTTER,
            "maxMip": 2,
            "rows": ["drop", "streak", "ligament", "mist"],
            "channels": "R=coverage G=light B=thickness",
            "repeat": False,
        },
    )
    return maps


def runtime_tile(maps):
    """Band-limited wave detail shared by the GPU and Canvas rasterizers."""
    def decode(name):
        rgb, info = maps[name]
        slopes = (rgb[:, :, :2].astype(float) - 128) * (info["slopeScale"] / 127)
        height = (rgb[:, :, 2].astype(float) - 128) * (info["heightScale"] / 127)
        return slopes, height

    # Both spectra are periodic in tile coordinates. A quarter turn preserves
    # the seams and keeps the two directional components from lining up.
    chop, height = decode("chop")
    fine, detail = decode("ripple")
    slopes = chop + np.rot90(fine)[:, :, ::-1] * [1, -1]
    height += np.rot90(detail)
    slopes *= 66 / np.sqrt(np.mean(np.sum(slopes ** 2, axis=2)))
    height *= 44 / height.std()
    # Average 2x2 footprints before ranking the torn film and the bubble rims.
    # Dark alpha is the dense part of the foam in both renderers.
    foam = maps["foam"][0].reshape(256, 2, 256, 2, 3).mean(axis=(1, 3))
    churn = maps["foam2"][0][:, :, 1]
    gaps = rank(-foam[:, :, 0] - 0.46 * foam[:, :, 1] - 0.18 * churn)
    edge = np.interp(gaps, [0, .1, .3, .5, .75, .9, .97, 1], [0, 14, 46, 82, 142, 199, 255, 255])
    return np.dstack((to_byte(128 - slopes), to_byte(128 + height), to_byte(edge)))


def write_runtime(maps):
    rgba = runtime_tile(maps)
    assert rgba.shape == (256, 256, 4) and rgba.dtype == np.uint8
    data = base64.b64encode(rgba.tobytes()).decode("ascii")
    path = OUT.parents[2] / "assets" / "materials" / "sea-detail.js"
    path.write_text(
        '"use strict";\n\n'
        '// Generated by tools/blender/water_maps.py. RG slopes, B height, A foam gaps.\n'
        f'SeaRace.seaDetail = "{data}";\n',
        encoding="ascii",
    )
    print(f"{path.name}: {path.stat().st_size} bytes, channel deviations {rgba.std(axis=(0, 1))}")


def main():
    OUT.mkdir(exist_ok=True)
    entries = {}
    maps = build()
    write_runtime(maps)
    for name, (rgb, info) in maps.items():
        data = png(rgb)
        (OUT / f"{name}.png").write_bytes(data)
        entries[name] = {
            "size": rgb.shape[0],
            **info,
            "src": "data:image/png;base64," + base64.b64encode(data).decode("ascii"),
        }
        print(f"{name}: {rgb.shape[0]}px, {len(data)} bytes PNG")
    js = (
        '"use strict";\n\n'
        "// Generated by tools/blender/water_maps.py. Do not edit by hand.\n"
        "// Load after src/core/math.js. Data, not colour: upload without flip,\n"
        "// premultiplication or colour-space conversion. Row 0 is v = 0.\n"
        "// Slope (R,G) = (byte - 128) / 127 * slopeScale; zero is byte 128.\n"
        "// Normal = normalize(-slope.u, 1, -slope.v). Ripple/chop height B is\n"
        "// (byte - 128) / 127 * heightScale, in tile lengths.\n"
        "// Wind and streaks run along +u: rotating the UVs must also rotate the\n"
        "// decoded slope. Spray heads travel to +v; wet runs flow to +v.\n"
        "// spray: CLAMP_TO_EDGE and TEXTURE_MAX_LEVEL = maxMip. Others: REPEAT.\n"
        f"SeaRace.waterMaps = {json.dumps(entries, indent=2)};\n"
    )
    (OUT / "water-maps.tmp").write_text(js)
    (OUT / "water-maps.tmp").replace(OUT / "water-maps.js")
    print(f"water-maps.js: {len(js)} bytes")


if __name__ == "__main__":
    main()
