import { useId } from "react";
import { motion } from "framer-motion";
import "./Tabs.css";

function Tabs({ label, options, value, onChange }) {
  const id = useId();

  return (
    <div className="tabs" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.value === value && (
            <motion.span layoutId={id} transition={{ type: "spring", stiffness: 420, damping: 34 }} />
          )}
          <b>{option.name}</b>
        </button>
      ))}
    </div>
  );
}

export default Tabs;
