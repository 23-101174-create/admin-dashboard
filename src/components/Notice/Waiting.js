import "./Notice.css";

function Waiting({ rows = 4, height = 110 }) {
  return (
    <div className="waiting" role="status">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, i) => (
        <i key={i} style={{ height }} />
      ))}
    </div>
  );
}

export default Waiting;
