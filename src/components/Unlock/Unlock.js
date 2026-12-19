import { useEffect, useRef } from "react";
import { animate } from "framer-motion";
import starPath from "../../data/star";
import "./Unlock.css";

function coverSize(x, y, rx, ry) {
  const dx = Math.max(x, window.innerWidth - x);
  const dy = Math.max(y, window.innerHeight - y);
  return (Math.sqrt(dx / rx) + Math.sqrt(dy / ry)) ** 2 * 1.25;
}

function Unlock({ star, onCovered, onDone }) {
  const path = useRef(null);
  const calls = useRef({});
  calls.current = { onCovered, onDone };

  useEffect(() => {
    let alive = true;
    let move;
    const { x, y, rx, ry, from } = star;
    const draw = (d) => path.current?.setAttribute("d", d);

    const run = async () => {
      const full = coverSize(x, y, rx, ry);
      move = animate(0, 1, {
        duration: 0.6,
        ease: [0.7, 0, 0.3, 1],
        onUpdate: (t) => {
          const size = from + (full - from) * t ** 2;
          draw(starPath({ x, y, rx: rx * size, ry: ry * size, turn: (Math.PI / 2) * t }));
        },
      });
      await move;
      if (!alive) return;
      calls.current.onCovered();

      const w = window.innerWidth;
      const h = window.innerHeight;
      const hole = Math.min(w, h) / 2;
      const open = coverSize(w / 2, h / 2, hole, hole);
      move = animate(0, 1, {
        duration: 0.8,
        delay: 0.08,
        ease: [0.6, 0, 0.2, 1],
        onUpdate: (t) => {
          const size = hole * open * t ** 2;
          const cut = starPath({ x: w / 2, y: h / 2, rx: size, ry: size, turn: (Math.PI / 2) * (t - 1) });
          draw(`M0 0H${w}V${h}H0Z${cut}`);
        },
      });
      await move;
      if (alive) calls.current.onDone();
    };

    run();
    return () => {
      alive = false;
      move?.stop();
    };
  }, [star]);

  return (
    <svg className="unlock" aria-hidden="true">
      <path ref={path} fillRule="evenodd" />
    </svg>
  );
}

export default Unlock;
