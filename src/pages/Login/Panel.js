import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

function panelPath(w, h, mode) {
  const phone = mode.includes("phone");
  const a = phone ? 112 : 158;
  const b = phone ? 84 : 122;
  const c = mode === "wide" ? 156 : 0;
  const e = mode === "wide" ? 92 : 0;
  const top = `M0 0H${w - a}C${w - a * 0.6} 0 ${w - a * 0.43} ${b * 0.3} ${w - a * 0.3} ${b * 0.6}C${w - a * 0.2} ${b * 0.82} ${w - a * 0.08} ${b * 0.95} ${w} ${b}V${h}`;
  if (!c) return `${top}H0Z`;
  return `${top}H${c}C${c * 0.6} ${h} ${c * 0.43} ${h - e * 0.3} ${c * 0.3} ${h - e * 0.6}C${c * 0.2} ${h - e * 0.82} ${c * 0.08} ${h - e * 0.95} 0 ${h - e}Z`;
}

function Panel({ mode, top, leaving, refused, still, children, ...form }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 504, h: 598 });
  const open = useMotionValue(still ? 1 : 0);
  const nudge = useMotionValue(0);
  const height = useTransform(open, (t) => `inset(0 0 ${(1 - t) * 100}% 0)`);
  const slide = useTransform(open, (t) => (1 - t) * 60);

  useEffect(() => {
    const node = ref.current;
    const watch = new ResizeObserver(() => setSize({ w: node.offsetWidth, h: node.offsetHeight }));
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (still) {
      open.set(1);
      return undefined;
    }
    const move = animate(open, leaving ? 0 : 1, {
      duration: leaving ? 0.36 : 0.9,
      delay: leaving ? 0 : 0.7,
      ease: leaving ? [0.7, 0, 0.84, 0] : [0.16, 1, 0.3, 1],
    });
    return () => move.stop();
  }, [leaving, still, open]);

  useEffect(() => {
    if (!refused || still) return undefined;
    const move = animate(nudge, [0, -12, 9, -5, 0], { duration: 0.42, ease: "easeOut" });
    return () => move.stop();
  }, [refused, still, nudge]);

  return (
    <motion.form
      ref={ref}
      className="login-panel"
      style={{ marginTop: top, x: nudge, y: slide, clipPath: height }}
      noValidate
      {...form}
    >
      <svg className="login-shape" aria-hidden="true">
        <path d={panelPath(size.w, size.h, mode)} />
      </svg>
      {children}
    </motion.form>
  );
}

export default Panel;
