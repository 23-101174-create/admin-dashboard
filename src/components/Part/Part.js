import { useId } from "react";
import "./Part.css";

function Part({ id, title, children }) {
  const heading = useId();

  return (
    <section className="part" id={id} aria-labelledby={heading}>
      <h2 id={heading}>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default Part;
