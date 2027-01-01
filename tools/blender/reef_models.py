"""Generate the small, offline meshes for the seabed camera.

Run with Blender in an empty process, for example
blender -b --factory-startup --python-exit-code 1 -P tools/blender/reef_models.py

Metres, +X forward, +Z up in Blender. Packed game data is +Y up, -Z left.
No .blend, intermediate binary files or external texture downloads are needed.
"""

import base64
import json
import math
from math import cos, sin, pi
from pathlib import Path
import random
import struct
import sys

import bpy
from mathutils import Vector

DEST = Path(__file__).resolve().parents[2] / "assets/materials/reef-shapes.js"
TURN = 2 * pi


def tone(code, scale=1):
    return tuple(min(255, round(scale * ((code >> n) & 255))) for n in (16, 8, 0))


class Shape:
    """Bake the pigment as a point attribute and use Blender's vertex normals."""

    def __init__(self, low, seed=1114):
        self.low = low
        self.rng = random.Random(seed)
        self.xyz = []
        self.rgb = []
        self.polys = []

    def point(self, p, color):
        self.xyz.append(tuple(p))
        self.rgb.append(color)
        return len(self.xyz) - 1

    def patch(self, points, color):
        self.polys.append(tuple(self.point(p, color) for p in points))

    def bridge(self, a, b):
        for i in range(len(a)):
            self.polys.append((a[i - 1], a[i], b[i], b[i - 1]))

    def cap(self, ring):
        # A fan avoids short slivers along the rim of a small cap after
        # millimetre quantisation, especially at the snout of a fish.
        center = tuple(sum(axis) / len(ring) for axis in zip(*(self.xyz[j] for j in ring)))
        color = tuple(round(sum(axis) / len(ring)) for axis in zip(*(self.rgb[j] for j in ring)))
        middle = self.point(center, color)
        for i in range(len(ring)):
            self.polys.append((ring[i - 1], ring[i], middle))

    def rod(self, a, b, r, end, tint, tip=None, count=6, cap=True):
        a, b = Vector(a), Vector(b)
        w = (b - a).normalized()
        u = w.cross(Vector((0, 1, 0)) if abs(w.y) < .9 else Vector((1, 0, 0))).normalized()
        v = w.cross(u)
        ring = [cos(TURN*i/count)*u + sin(TURN*i/count)*v for i in range(count)]
        lower = [self.point(a + r*d, tint) for d in ring]
        upper = [self.point(b + end*d, tip or tint) for d in ring]
        self.bridge(lower, upper)
        if cap:
            self.cap(lower[::-1])
            self.cap(upper)

    def solid(self, centre, scale, color, noisy=0, segments=8, latitudes=4):
        x, y, z = centre
        a, b, c = scale
        last = None
        for j in range(latitudes):
            t = pi * ((j + .28) / (latitudes - .44) - .5)
            ring = []
            for i in range(segments):
                theta = (i + .32*(j & 1)) * TURN / segments
                r = (1 + noisy*self.rng.uniform(-1, 1))*cos(t)
                p = (x + a*r*cos(theta), y + b*r*sin(theta), z + c*sin(t))
                ring.append(self.point(p, tone(color, .85 + .15*sin(t))))
            if last:
                self.bridge(last, ring)
            else:
                self.cap(ring[::-1])
            last = ring
        self.cap(last)

    def mesh(self, name):
        m = bpy.data.meshes.new(name)
        m.from_pydata(self.xyz, [], self.polys)
        m.update()
        if m.validate():
            raise ValueError(f"{name} needed automatic repair")
        attr = m.color_attributes.new(name="Pigment", type="FLOAT_COLOR", domain="POINT")
        for entry, rgb in zip(attr.data, self.rgb, strict=True):
            entry.color = tuple(v/255 for v in rgb) + (1.,)
        m.calc_loop_triangles()
        return m


def fish(m, reef):
    # The tail bends in the vertex shader. The gill and eye move with the head.
    width = .052 if reef else .044
    height = .112 if reef else .062
    dark = 0x233d52 if reef else 0x28505b
    pale = 0xffca4e if reef else 0xb5e1d9
    light = 0xffea9e if reef else 0xeff4e5
    fin = 0xf99038 if reef else 0x428685
    rings = [(-.190, .16), (-.150, .32), (-.086, .79), (-.062, .94),
             (-.040, .99), (.014, 1.), (.035, .96), (.057, .88),
             (.090, .66), (.108, .47), (.138, .20), (.152, .10)]
    if m.low:
        rings = [rings[i] for i in [0, 2, 4, 6, 8, 11]]
    n = 6 if m.low else 12
    last = None
    for j, (x, r) in enumerate(rings):
        ring = []
        for i in range(n):
            t = i*TURN/n
            upper = sin(t)
            c = light if upper < -.26 else pale
            if (reef and (abs(x+.062) < .013 or .03 < x < .051)) or upper > .76:
                c = dark
            if not reef and abs(upper) < .20:
                c = 0x9ac4b2
            y = width*r*cos(t)
            z = height*r*upper + .008*(r-1)
            ring.append(m.point((x, y, z), tone(c)))
        if last:
            m.bridge(last, ring)
        else:
            m.cap(ring[::-1])
        last = ring
    m.cap(last)
    # Forked tail, anal fin, dorsal sail and paired pectoral fins.
    for sign in (-1, 1):
        m.patch([(-.158, 0, sign*.022), (-.244, 0, sign*.064-.008),
                 (-.224, 0, -.008), (-.175, 0, -.008)], tone(fin))
        m.patch([(-.125, 0, sign*.48*height), (-.112, 0, sign*1.25*height),
                 (-.045, 0, sign*1.18*height), (.056, 0, sign*.63*height)], tone(fin, .85))
        m.patch([(.058, sign*width*.74, .005), (.003, sign*.080, -.037),
                 (-.038, sign*.074, -.025), (.033, sign*width*.84, .017)], tone(fin))
        centre = (.092, sign*width*.65, .015)
        p = Vector(centre)
        normal = Vector((.45, sign, .12)).normalized()
        offset = p + normal*.006
        m.rod(p - normal*.004, offset, .014, .012, tone(light), count=5 if m.low else 8)
        m.rod(offset, offset+normal*.003, .009, .008, tone(0x10202b), count=5 if m.low else 8)
        if not m.low:
            m.patch([(.115, 0, -.012), (.148, 0, -.012), (.128, sign*.017, -.009)], tone(dark))
            m.rod((.071, sign*width*.83, .019), (.065, sign*width*.84, -.025),
                  .002, .002, tone(dark), count=4)



def grass(m, kelp):
    # Ribbon centres are anchored below the substrate. Keep a little
    # curvature even at time zero and when motion is reduced.
    n = (5 if m.low else 9) if kelp else (8 if m.low else 16)
    levels = 4 if m.low else 8
    for blade in range(n):
        seed = m.rng.random()
        h = (.55 + .47*seed) * (1.14 if kelp else .65)
        angle = blade*2.39996
        a, b = cos(angle), sin(angle)
        left = right = None
        for j in range(levels + 1):
            t = j/levels
            width = (.054 if kelp else .017) * (.07 + sin(pi*t)**.52)
            phase = seed*TURN + 1.15*t + .35*sin(t*9)
            radius = .034 + (.21 if kelp else .28)*t*t + .035*sin(t*5+seed)
            p = Vector((a*radius+.047*sin(8*t+seed), b*radius, h*t-.06))
            lateral = Vector((cos(phase), sin(phase), .14*sin(9*t)))*width
            pigment = tone(0x9dae36 if kelp else 0x82c252, .32 + .75*t)
            l = m.point(p - lateral, pigment)
            r = m.point(p + lateral, pigment)
            if j:
                m.polys.append((left, right, r, l))
            left, right = l, r


def coral(m):
    # A branching staghorn with pale growing tips.
    def stem(start, heading, radius, length, n):
        d = Vector(heading).normalized()
        end = start + length*d
        color = [0xff9368, 0xf46d5c, 0xe94b57, 0x972d4b][n]
        m.rod(start, end, radius, radius*(.66 if n else .25),
              tone(color), tone(0xffcf99 if not n else color), 4 if m.low else 6)
        if not n:
            return
        theta = m.rng.random()*TURN
        for s in (-1, 1):
            new = .55*d + Vector((s*.74*cos(theta), s*.74*sin(theta), .62))
            stem(end-.1*length*d, new, .7*radius, length*m.rng.uniform(.55, .91), n-1)
    for i in range(5):
        a = i*TURN/5
        stem(Vector((.035*cos(a), .035*sin(a), -.05)), (.85*cos(a), .85*sin(a), .9),
             .049, .22+m.rng.random()*.15, 1 if m.low else 2)


def sponge(m):
    # Cup sponges. The returned lip and dark interior stay visible from above.
    for i in range(3 if m.low else 6):
        a = i*2.4
        x, y = .11*cos(a), .11*sin(a)
        r = m.rng.uniform(.042, .079)
        height = m.rng.uniform(.21, .53)
        last = None
        count = 5 if m.low else 9
        for z, k, col in [(-.13, .86, 0x703659), (.74, .82, 0xbc5488),
                          (1, 1, 0xfcb86a), (.99, .75, 0xf9a477), (.51, .38, 0x421f42)]:
            p = []
            for j in range(count):
                t = TURN*j/count
                p.append(m.point((x*(1+.73*z)+r*k*cos(t), y*(1+.73*z)+r*k*sin(t),
                                  z*height+.008*cos(3*t+a)), tone(col)))
            if last:
                m.bridge(last, p)
            last = p
        m.polys.append(last)


def shell(m):
    # Two fluted valves meeting along a scalloped edge.
    n = 8 if m.low else 22
    rim = []
    for side in (-1, 1):
        p = m.point((-.064, 0, .018), tone(0xdd8965))
        inner, outer = [], []
        for j in range(n+1):
            a = (2*j/n-1)*.84
            pigment = tone(0xfde5b5 if j & 1 else 0xffb686)
            h = (.012+.023*cos(a*1.52))*(.84 if j & 1 else 1.)
            inner.append(m.point((.085*cos(a)-.064, .085*sin(a), .019+side*h), pigment))
            if side == -1:
                r = .151 if j & 1 else .154
                rim.append(m.point((r*cos(a)-.064, r*sin(a), .012+cos(4*a)*.003), pigment))
            outer.append(rim[j])
            if j:
                tri = [p, inner[-2], inner[-1]]
                quad = [inner[-2], outer[-2], outer[-1], inner[-1]]
                m.polys.extend((tri[::side], quad[::side]))


def ruin(m):
    # Salt-scoured posts, iron straps and a broken walkway.
    for s in (-1, 1):
        x = .78*s
        tip = (x+.13*s, .075*s, 1.42+.56*s)
        m.rod((x, 0, -.54), tip, .163, .134, tone(0x484234), tone(0xa7885d), 6 if m.low else 12)
        for t in (.42, .78):
            def pos(h):
                return (x+.13*s*h, .075*s*h, -.54+(tip[2]+.54)*h)
            m.rod(pos(t), pos(t+.048), .169, .168, tone(0x654336), tone(0xac573b), 7 if m.low else 12)
        if not m.low:
            for j in range(6):
                a = TURN*j/6
                m.solid((x+.16*cos(a), .16*sin(a), .19+.09*j),
                        (.055, .05, .061), 0x8e9769, .18, 5, 3)
    m.rod((-.84, .15, .12), (.87, .15, .74), .115, .085, tone(0x63533f), tone(0x957245), 4)
    for j in range(4):
        x = j*.31-.44
        m.rod((x-.14, -.57, .025), (x+.18, .42, .15+j*.025),
              .108, .11, tone(0x624f3e), tone(0x946842), 4)


def stone(m):
    m.solid((0, 0, .12), (.46, .38, .36), 0x978c7a, .235,
            6 if m.low else 10, 3 if m.low else 6)



def encode(mesh):
    # 12 bytes per vertex. Millimetres, signed unit normals, RGB.
    blob = bytearray()
    for v, entry in zip(mesh.vertices, mesh.color_attributes["Pigment"].data, strict=True):
        x, y, z = v.co
        a, b, c = v.normal
        if abs(v.normal.length - 1) > .0001:
            raise ValueError(f"{mesh.name} invalid vertex normal {v.index}")
        blob.extend(struct.pack("<hhhbbbBBB", *(round(t*1000) for t in (x, z, -y)),
                                *(round(t*127) for t in (a, c, -b)),
                                *(round(t*255) for t in entry.color[:3])))
    for tri in mesh.loop_triangles:
        blob.extend(struct.pack("<HHH", *tri.vertices))
    return [len(mesh.vertices), base64.b64encode(blob).decode("ascii")]


def verify(mesh, packed):
    count, data = packed
    raw = base64.b64decode(data, validate=True)
    assert count == len(mesh.vertices)
    points = []
    for i, v in enumerate(mesh.vertices):
        x, y, z, a, b, c, red, green, blue = struct.unpack_from("<hhhbbbBBB", raw, i*12)
        p = Vector((x, -z, y))/1000
        n = Vector((a, -c, b))/127
        assert (v.co-p).length < .00087 and (v.normal-n).length < .007
        attr = mesh.color_attributes["Pigment"].data[i]
        assert [round(t*255) for t in attr.color[:3]] == [red, green, blue]
        points.append(p)
    triangles = list(struct.iter_unpack("<HHH", raw[count*12:]))
    assert len(triangles) == len(mesh.loop_triangles) <= 3000
    assert {i for face in triangles for i in face} == set(range(count))
    for ids, tri in zip(triangles, mesh.loop_triangles, strict=True):
        assert ids == tuple(tri.vertices)
        a, b, c = (points[i] for i in ids)
        assert (b-a).cross(c-a).length > .0000001, (mesh.name, ids)
    span = [round(max(x)-min(x), 3) for x in zip(*points)]
    print(mesh.name, "triangles", len(triangles), "metres XYZ", span, "bytes", len(raw))
    return len(triangles)


def main():
    variants = {"perch": lambda m: fish(m, False), "butterfly": lambda m: fish(m, True),
                "eelgrass": lambda m: grass(m, False), "kelp": lambda m: grass(m, True),
                "antler": coral, "sponge": sponge, "shell": shell, "pier": ruin, "stone": stone}
    models = {}
    totals = [0, 0]
    for name, create in variants.items():
        models[name] = []
        last = None
        for lod in range(2):
            shape = Shape(lod == 1)
            create(shape)
            mesh = shape.mesh(name + "_LOD" + str(lod))
            packed = encode(mesh)
            n = verify(mesh, packed)
            if last is not None:
                assert n < last
            last = n
            totals[lod] += n
            models[name].append(packed)
            bpy.data.meshes.remove(mesh)
    result = ('"use strict";\n\n// Generated by tools/blender/reef_models.py. Decode on the first seabed view.\n'
              'SeaRace.reefShapes = ' + json.dumps(models, indent=2) + ';\n')
    print("Reef meshes", len(models), totals, "script bytes", len(result))
    if "--verify" in sys.argv:
        assert DEST.read_text(encoding="utf-8") == result
        print("Verified", DEST)
    elif "--measure" not in sys.argv:
        DEST.write_text(result, encoding="utf-8")
        print("Wrote", DEST)


if __name__ == "__main__":
    main()
