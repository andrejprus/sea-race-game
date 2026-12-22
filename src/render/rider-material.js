"use strict";

SeaRace.riderMaterial = (() => {
  // RGB is a field of auburn fibers. The alpha channel holds the soft skin
  // relief. Medians and contrasting pigment bands were measured separately
  // on the OpenArt hair and complexion references. Generate the detail once,
  // so both renderers can use it without downloading a remote file.
  let image;
  const swatches = [0x3c0c04, 0x581d09, 0x682b15, 0x783719, 0x954720, 0xb66835, 0xc58659, 0xeab079];
  const colors = swatches.map((s) => [s >> 16, (s >> 8) & 255, s & 255]);
  const clamp = (v, n) => Math.max(0, Math.min(v, n));
  function material() {
    if (image) return image;
    const n = 512,
      data = new Uint8ClampedArray(n * n * 4);
    const tau = 2 * Math.PI;
    let seed = 12776053;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const root = Float32Array.from(
      { length: n },
      () => random() * 0.68 + random() * 0.24 + random() * 0.08,
    );
    const group = Float32Array.from({ length: n / 4 }, () => random() - 0.5);
    for (let y = 0; y < n; y++) {
      const v = (y * tau) / n,
        wave = 2.3 * Math.sin(v) + 1.2 * Math.cos(v * 3);
      for (let x = 0; x < n; x++) {
        const u = (x * tau) / n;
        const index = x + wave + 0.6 * Math.sin(6 * u + 2 * v) + 1.4 * Math.cos(u * 11 + v);
        const left = Math.floor(index),
          f = index - left;
        const fiber = root[(left + n) % n] * (1 - f) + root[(left + n + 1) % n] * f;
        const bundle = group[Math.floor((index + n) * 0.25) % group.length];
        const tone = clamp(
          3.43 +
            (fiber - 0.5) * 8 +
            bundle * 1.6 +
            0.195 * Math.sin(3 * u - v) +
            0.49 * Math.sin(33 * u + v) +
            0.157 * Math.sin(7 * v - 57 * u),
          6.999,
        );
        const a = colors[Math.floor(tone)],
          b = colors[Math.ceil(tone)];
        const addr = (y * n + x) * 4;
        for (let k = 0; k < 3; k++) data[addr + k] = a[k] + (b[k] - a[k]) * (tone % 1);
        data[addr + 3] =
          128 +
          (random() + random() - 1) * 40 +
          4 * Math.cos(13 * u + 5 * v) +
          4 * Math.cos(3 * u - 11 * v);
      }
    }
    for (let j = 0; j < 620; j++) {
      const cx = random() * n,
        cy = random() * n,
        r = 0.59 + random() ** 3 * 3.4,
        amount = (random() * 0.64 + 0.36) * 0.59;
      for (let y = Math.floor(cy - 2 * r); y <= cy + 2 * r; y++)
        for (let x = Math.floor(cx - 2 * r); x <= cx + 2 * r; x++) {
          const off = 4 * (((y + n) % n) * n + ((x + n) % n)) + 3;
          data[off] *= 1 - amount * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
        }
    }
    return (image = { data, width: n, height: n });
  }
  return material;
})();
