import { motion, useReducedMotion } from "framer-motion";
import "./Roll.css";

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function Roll({ value, delay = 0 }) {
  const still = useReducedMotion();

  return (
    <span className="roll">
      <span className="sr-only">{value}</span>
      {[...String(value)].map((digit, i, all) => (
        <span className="roll-digit" key={all.length - i} aria-hidden="true">
          <span className="roll-size">{digit}</span>
          <motion.span
            className="roll-strip"
            initial={still ? false : { y: "0%" }}
            animate={{ y: `${digit * -10}%` }}
            transition={still ? { duration: 0 } : { duration: 1.3, delay: delay + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {digits.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default Roll;
