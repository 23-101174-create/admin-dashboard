import { useId } from "react";
import { LuChevronDown, LuCircleAlert } from "react-icons/lu";
import "./Field.css";

function Field({ label, error, hint, optional, prefix, as: Tag = "input", children, ...input }) {
  const id = useId();
  const notes = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");

  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {optional && <em>optional</em>}
      </label>
      <div className={`box ${error ? "bad" : ""} ${Tag}`}>
        {prefix && <span className="box-prefix">{prefix}</span>}
        <Tag id={id} aria-invalid={!!error} aria-describedby={notes || undefined} {...input}>
          {children}
        </Tag>
        {Tag === "select" && <LuChevronDown aria-hidden="true" />}
      </div>
      {error && (
        <p className="field-error" id={`${id}-error`}>
          <LuCircleAlert aria-hidden="true" />
          {error}
        </p>
      )}
      {hint && (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
}

export default Field;
