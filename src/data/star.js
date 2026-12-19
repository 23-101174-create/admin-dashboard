const tips = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

function starPath({ x, y, rx, ry, turn = 0, leanX = 0, leanY = 0 }) {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const points = tips.map(([u, v]) => [u * cos - v * sin, u * sin + v * cos]);
  const place = (u, v, lean = 0) => {
    const px = x + u * rx + leanX * lean;
    const py = y + v * ry + leanY * lean;
    return `${px.toFixed(1)} ${py.toFixed(1)}`;
  };

  let path = `M${place(...points[0])}`;
  points.forEach((from, i) => {
    const to = points[(i + 1) % 4];
    const first = [from[0] * 0.42 + to[0] * 0.07, from[1] * 0.42 + to[1] * 0.07];
    const second = [from[0] * 0.07 + to[0] * 0.42, from[1] * 0.07 + to[1] * 0.42];
    path += `C${place(...first, 1)} ${place(...second, 1)} ${place(...to)}`;
  });
  return `${path}Z`;
}

export default starPath;
