import { Link } from "react-router-dom";
import "./IconButton.css";

function IconButton({ icon: Icon, label, to, className = "", ...rest }) {
  const Tag = to ? Link : "button";
  const props = to ? { to } : { type: "button" };

  return (
    <Tag className={`icon-button ${className}`} aria-label={label} title={label} {...props} {...rest}>
      <Icon aria-hidden="true" />
    </Tag>
  );
}

export default IconButton;
