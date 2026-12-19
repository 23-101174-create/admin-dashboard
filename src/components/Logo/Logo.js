import logo from "../../data/logo";
import "./Logo.css";

const letters = logo.parts.slice(0, -1);
const top = 84;

function Logo({ className = "" }) {
  return (
    <svg
      className={`logo ${className}`}
      viewBox={`0 ${top} ${logo.width} ${logo.height - top}`}
      role="img"
      aria-label="Rawda"
    >
      {letters.map((part, i) => (
        <path key={i} d={part} />
      ))}
    </svg>
  );
}

export default Logo;
