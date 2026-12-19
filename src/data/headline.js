import letters from "./letters";

const height = 859;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function wordWidth(word, cap) {
  const chars = [...word];
  const total = chars.reduce((sum, c) => sum + letters[c].width, 0);
  return ((total - 60) * cap) / height;
}

function drawWord(word, { x, y, cap, stretch = 1, slant = 0 }) {
  const size = cap / height;
  const tilt = Math.tan((slant * Math.PI) / 180);
  let left = x - letters[word[0]].x * size * stretch;

  const chars = [...word].map((char) => {
    const letter = letters[char];
    const ox = left + letter.x * size * stretch;
    const oy = y + letter.y * size;
    const d = letter.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => {
      const py = oy + b * size;
      const px = ox + a * size * stretch + (y + cap - py) * tilt;
      return `${px.toFixed(1)} ${py.toFixed(1)}`;
    });
    const eye = char === "O" && {
      x: ox + 280 * size * stretch,
      y: y + cap / 2,
      rx: 200 * size * stretch,
      ry: 330 * size,
    };
    left += letter.width * size * stretch;
    return { char, d, eye };
  });

  return { word, y, cap, slant, chars };
}

function sideLayout(w, h) {
  const pad = clamp(w * 0.033, 30, 72);
  const logo = clamp(w * 0.122, 130, 230);
  const top = pad * 0.67 + logo * 0.215 + 48;
  const cap = (h - top - 70) / 3.12;
  const gap = cap * 0.06;
  const stretch = clamp((w * 0.465) / wordWidth("BEHIND", cap), 0.78, 1.3);
  const row = (i) => top + i * (cap + gap);

  return {
    mode: "side",
    pad,
    logo,
    words: [
      drawWord("BEHIND", { x: pad, y: row(0), cap, stretch }),
      drawWord("THE", { x: pad - cap * 0.1, y: row(1), cap, stretch, slant: 9 }),
      drawWord("WORK.", { x: pad, y: row(2), cap, stretch }),
    ],
    star: { x: w * 0.603, y: h * 0.527, rx: w * 0.556, ry: h * 0.767 },
  };
}

function stackLayout(w, h) {
  const phone = w < 640;
  const pad = clamp(w * 0.052, 20, 56);
  const logo = clamp(w * 0.206, 120, 180);
  const top = pad + logo * 0.215 + (phone ? 28 : 34);
  const room = w - pad * 2;
  const cap = Math.min(room / wordWidth("BEHIND", 1), Math.max(h, 640) * 0.3);
  const stretch = clamp(room / wordWidth("BEHIND", cap), 1, 1.3);
  const width = wordWidth("BEHIND", cap) * stretch;
  const space = 0.16;
  const small = width / ((wordWidth("THE", 1) + wordWidth("WORK.", 1) + space) * stretch);
  const second = top + cap * 1.065;
  const work = pad + (wordWidth("THE", small) + small * space) * stretch;
  const starY = top + (cap + small) * 1.26;

  return {
    mode: phone ? "stack phone" : "stack",
    pad,
    logo,
    words: [
      drawWord("BEHIND", { x: pad, y: top, cap, stretch }),
      drawWord("THE", { x: pad - small * 0.1, y: second, cap: small, stretch, slant: 9 }),
      drawWord("WORK.", { x: work, y: second, cap: small, stretch }),
    ],
    panel: second + small + (phone ? 36 : 28),
    star: { x: w * (phone ? 0.55 : 0.647), y: starY, rx: w * 0.75, ry: starY + 6 },
  };
}

function headlineLayout(w, h) {
  return w >= 1024 && h >= 600 && w > h ? sideLayout(w, h) : stackLayout(w, h);
}

export default headlineLayout;
