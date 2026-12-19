import { useState } from "react";
import { motion } from "framer-motion";

const rise = [0.16, 1, 0.3, 1];
const drop = [0.7, 0, 0.84, 0];

function Letters({ layout, leaving, still, lean, onLean, fill }) {
  let order = 0;

  return layout.words.map(({ word, cap, slant, chars }, row) => (
    <g key={word} clipPath={`url(#login-row-${row})`} fill={fill}>
      {chars.map(({ d }, i) => {
        const key = `${row}-${i}`;
        const delay = leaving ? order * 0.012 : 0.35 + order * 0.035;
        order += 1;
        return (
          <motion.path
            key={key}
            d={d}
            fillRule="evenodd"
            initial={still ? false : { y: cap * 1.1 }}
            animate={{ y: leaving ? -cap * 1.1 : 0, skewX: lean === key ? (slant ? 9 : -9) : 0 }}
            transition={{
              y: { duration: leaving ? 0.38 : 0.95, ease: leaving ? drop : rise, delay },
              skewX: { type: "spring", stiffness: 260, damping: 16 },
            }}
            onPointerEnter={onLean && (() => onLean(key))}
            onPointerLeave={onLean && (() => onLean(null))}
          />
        );
      })}
    </g>
  ));
}

function Headline({ layout, star, eye, leaving, still }) {
  const [lean, setLean] = useState(null);
  const shared = { layout, leaving, still, lean };

  return (
    <svg className="login-art" aria-hidden="true">
      <defs>
        {layout.words.map(({ word, y, cap }, row) => (
          <clipPath id={`login-row-${row}`} key={word}>
            <rect x="0" y={y - 4} width="100%" height={cap + 8} />
          </clipPath>
        ))}
        <clipPath id="login-star">
          <motion.path d={star} />
        </clipPath>
      </defs>
      <motion.path className="login-star" d={star} />
      <Letters {...shared} fill="var(--warm)" onLean={still ? undefined : setLean} />
      <g className="login-over" clipPath="url(#login-star)">
        <Letters {...shared} fill="var(--smoothie)" />
      </g>
      <motion.path className="login-eye" d={eye} />
    </svg>
  );
}

export default Headline;
