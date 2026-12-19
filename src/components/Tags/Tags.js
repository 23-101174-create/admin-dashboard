import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LuCircleAlert, LuPlus, LuX } from "react-icons/lu";
import "./Tags.css";

function Tags({ label, optional, error, placeholder, value, onChange }) {
  const [text, setText] = useState("");
  const input = useRef(null);

  const add = () => {
    const word = text.trim();
    if (!word) return;
    if (!value.some((item) => item.toLowerCase() === word.toLowerCase())) onChange([...value, word]);
    setText("");
  };

  const press = (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    add();
  };

  const remove = (word) => {
    onChange(value.filter((item) => item !== word));
    input.current.focus();
  };

  return (
    <fieldset className="field tags">
      <legend className="field-label">
        {label} {optional && <em>optional</em>}
      </legend>
      <ul>
        <AnimatePresence initial={false} mode="popLayout">
          {value.map((word) => (
            <motion.li
              key={word}
              layout
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 480, damping: 30 }}
            >
              {word}
              <button type="button" onClick={() => remove(word)} aria-label={`Remove ${word}`}>
                <LuX aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
        <li className="tags-new">
          <input
            ref={input}
            value={text}
            placeholder={placeholder}
            aria-label={`Add to ${label}`}
            aria-invalid={!!error}
            maxLength={80}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={press}
            onBlur={add}
          />
          <button type="button" onClick={add} aria-label="Add">
            <LuPlus aria-hidden="true" />
          </button>
        </li>
      </ul>
      {error && (
        <p className="field-error">
          <LuCircleAlert aria-hidden="true" />
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default Tags;
