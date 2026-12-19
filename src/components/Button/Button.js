import { Link } from "react-router-dom";
import "./Button.css";

function Button({ to, look = "primary", icon: Icon, children, ...rest }) {
  const Tag = to ? Link : "button";
  const props = to ? { to } : { type: "button" };

  return (
    <Tag className={`button ${look}`} {...props} {...rest}>
      {Icon && <Icon aria-hidden="true" />}
      {children}
    </Tag>
  );
}

export default Button;
