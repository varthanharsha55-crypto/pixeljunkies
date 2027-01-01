// A menu word that breaks into pixels and comes back as its funny name, written in our own pixel letters, when the light is on it.
const G = {
  A: '.####. ###### ##..## ##..## ###### ###### ##..## ##..## ##..##', D: '#####. ###### ##..## ##..## ##..## ##..## ##..## ###### #####.', E: '###### ###### ##.... #####. #####. ##.... ##.... ###### ######',
  H: '##..## ##..## ##..## ###### ###### ##..## ##..## ##..## ##..##', I: '## ## ## ## ## ## ## ## ##', K: '##..## ##..## ##.##. ####.. ###... ####.. ##.##. ##..## ##..##', L: '##.... ##.... ##.... ##.... ##.... ##.... ##.... ###### ######',
  M: '##....## ###..### ######## ######## ##.##.## ##.##.## ##....## ##....## ##....##', N: '##...## ###..## ####.## ####.## ##.#### ##.#### ##..### ##...## ##...##', O: '.####. ###### ##..## ##..## ##..## ##..## ##..## ###### .####.',
  P: '#####. ###### ##..## ##..## ###### #####. ##.... ##.... ##....', S: '.##### ###### ##.... #####. .##### ....## ....## ###### #####.', T: '###### ###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##.. ..##..', U: '##..## ##..## ##..## ##..## ##..## ##..## ##..## ###### .####.',
  W: '##....## ##....## ##....## ##.##.## ##.##.## ######## ######## ###..### ##....##', Y: '##..## ##..## ##..## ###### .####. ..##.. ..##.. ..##.. ..##..', '?': '.####. ###### ##..## ...### ..###. ..##.. ...... ..##.. ..##..', "'": '## ## #. .. .. .. .. .. ..',
};
export function letters(text) {                               // the cells of a text: [column, row] pairs and the width in cells
  const out = []; let x = 0;
  for (const ch of text.toUpperCase()) { if (ch === ' ') { x += 4; continue; } const g = G[ch].split(' '); g.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') out.push([x + i, j]); })); x += g[0].length + 1; }
  return { cells: out, wide: x - 1 };
}
const PAD = 70, ease = (x) => x * x * (3 - 2 * x), one = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k;

export class Word {
  constructor(link) {
    this.link = link; this.name = link.textContent.trim(); this.label = link.dataset.lit; this.p = 0; this.want = 0; this.drawn = -1;
    this.cv = document.createElement('canvas'); this.cv.setAttribute('aria-hidden', 'true'); link.append(this.cv); this.c = this.cv.getContext('2d');
  }
  measure(room) {                                             // room: how wide the funny name may be
    const s = getComputedStyle(this.link), size = parseFloat(s.fontSize), k = Math.min(devicePixelRatio || 1, 3), b = document.createElement('i'); b.style.cssText = 'display:inline-block;width:0;height:0'; this.link.prepend(b);
    const box = this.link.getBoundingClientRect(), base = b.getBoundingClientRect().bottom - box.top, left = Math.round((b.getBoundingClientRect().left - box.left) * k) / k; b.remove();
    const t = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), font = `${s.fontWeight} ${size}px ${s.fontFamily}`; t.font = font; const cap = t.measureText('H').actualBoundingBoxAscent, B = letters(this.label), q = Math.max(2, Math.floor(Math.min(cap / 8.6, room / B.wide) * k) / k);
    Object.assign(this, { k, q, W: Math.ceil(Math.max(this.link.scrollWidth, B.wide * q + left)) + PAD * 2, H: Math.ceil(box.height) + PAD * 2, colors: [s.getPropertyValue('--word').trim(), s.getPropertyValue('--lit').trim()] });
    // the normal word, cut into the same pixels
    const w = Math.ceil(t.measureText(this.name.toUpperCase()).width) + 8, h = Math.ceil(cap * 1.3); t.canvas.width = w; t.canvas.height = h; t.font = font; t.letterSpacing = s.letterSpacing; t.fillText(this.name.toUpperCase(), 0, cap + 2); const d = t.getImageData(0, 0, w, h).data, A = [];
    for (let y = 2 - (Math.ceil(cap / q) * q - cap) / 2; y < cap + q; y += q) for (let x = 0; x < w; x += q) { let n = 0; for (let i = 0; i < 9; i++) { const u = Math.round(x + ((i % 3) + 0.5) * q / 3), v = Math.round(y + (Math.floor(i / 3) + 0.5) * q / 3); n += v >= 0 && v < h && u < w ? d[(v * w + u) * 4 + 3] : 0; } if (n / 9 > 128) A.push([left + x, base - cap - 2 + y]); }
    const snap = (v) => Math.round(v * k) / k, top = snap(base - (cap + 9 * q) / 2), fx = (box.left * k - Math.round(box.left * k)) / k, fy = (box.top * k - Math.round(box.top * k)) / k, C = B.cells.map(([i, j]) => [left + i * q, top + j * q]), by = (a, b) => a[0] - b[0] || a[1] - b[1]; A.sort(by); C.sort(by);
    const n = Math.max(A.length, C.length), far = Math.max(1, ...C.map((c) => c[0]), ...A.map((c) => c[0])); let r = 11 + this.label.length; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    this.bits = Array.from({ length: n }, (_, i) => { const a = A[Math.floor((i * A.length) / n)], c = C[Math.floor((i * C.length) / n)]; return [...a, ...c, (rnd() - 0.5) * 13 * q, (rnd() - 0.5) * 14 * q, ((1 - a[0] / far) * 0.75 + rnd() * 0.25) * 0.42]; });
    this.end = { w: B.wide * q, mid: top + 4.5 * q }; this.cv.width = Math.round(this.W * k); this.cv.height = Math.round(this.H * k); this.cv.style.cssText = `left:${-PAD - fx}px;top:${-PAD - fy}px;width:${this.W}px;height:${this.H}px`; this.drawn = -1; this.draw();
  }
  step(dt, calm) {
    if (calm) this.p = this.want; else if (this.p !== this.want) this.p = this.want ? Math.min(1, this.p + dt / 0.52) : Math.max(0, this.p - dt / 0.4);
    if (this.p !== this.drawn) this.draw();
  }
  draw() {
    if (!this.bits) return; const { c, k, p, q } = this; this.drawn = p; this.link.classList.toggle('lit', p > 0); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, this.W, this.H); if (!p) return; c.translate(PAD, PAD);
    const px = (v) => Math.round(v * k) / k, groups = [[], [], []];
    for (const b of this.bits) { const u = one((p - b[6]) / 0.58), e = ease(u), fly = Math.sin(u * Math.PI), s = q * (1 - fly * 0.35); groups[u < 0.3 ? 0 : u < 0.62 ? 1 : 2].push([px(mix(b[0], b[2], e) + b[4] * fly + (q - s) / 2), px(mix(b[1], b[3], e) + b[5] * fly + (q - s) / 2), u === 0 || u === 1 ? q : px(s)]); }
    [this.colors[0], '#ff9df2', this.colors[1]].forEach((color, i) => { c.fillStyle = color; for (const [x, y, s] of groups[i]) c.fillRect(x, y, s, s); });
  }
}
