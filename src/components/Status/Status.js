import "./Status.css";

function Status({ look = "", children }) {
  return (
    <span className={`status ${look}`}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

export default Status;
