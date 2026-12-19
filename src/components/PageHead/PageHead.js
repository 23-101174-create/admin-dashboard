import useTitle from "../../hooks/useTitle";
import "./PageHead.css";

function PageHead({ title, lead, children }) {
  useTitle(title);

  return (
    <header className="head">
      <div>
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
