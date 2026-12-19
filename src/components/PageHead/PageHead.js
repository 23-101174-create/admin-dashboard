import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import useTitle from "../../hooks/useTitle";
import "./PageHead.css";

function PageHead({ title, lead, back, children }) {
  useTitle(title);

  return (
    <header className="head">
      <div>
        {back && (
          <Link className="head-back" to={back.to}>
            <LuArrowLeft aria-hidden="true" />
            {back.name}
          </Link>
        )}
        <h1>
          <span>{title}</span>
        </h1>
        {lead && <p>{lead}</p>}
      </div>
      {children && <div className="head-actions">{children}</div>}
    </header>
  );
}

export default PageHead;
