import { useId } from "react";
import Star from "../../components/Star/Star";

function Field({ label, error, children, ...input }) {
  const id = useId();

  return (
    <div className={`login-field ${error ? "wrong" : ""}`}>
      <label htmlFor={id}>
        {label}
        <Star className="login-mark" />
      </label>
      <div className="login-box">
        <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...input} />
        {children}
      </div>
      <p className="login-error" id={`${id}-error`} role="alert">
        {error}
      </p>
    </div>
  );
}

export default Field;
