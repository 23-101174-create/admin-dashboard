import { Link } from "react-router-dom";
import "./Button.css";

function Button({ to, href, look = "primary", icon: Icon, busy, disabled, children, ...rest }) {
  let Tag = "button";
  let props = { type: "button", disabled: disabled || busy, "aria-busy": busy || undefined };
  if (to) [Tag, props] = [Link, { to }];
  if (href) [Tag, props] = ["a", { href }];

  return (
    <Tag className={`button ${look}`} {...props} {...rest}>
      {busy ? <i className="button-wait" aria-hidden="true" /> : Icon && <Icon aria-hidden="true" />}
      {children}
    </Tag>
  );
}

export default Button;
