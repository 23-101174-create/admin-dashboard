import "./Notice.css";

function Notice({ icon: Icon, title, children, alert }) {
  return (
    <div className="notice" role={alert ? "alert" : undefined}>
      {Icon && <Icon aria-hidden="true" />}
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export default Notice;
