import starPath from "../../data/star";

const shape = starPath({ x: 12, y: 12, rx: 12, ry: 12 });

function Star({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={shape} fill="currentColor" />
    </svg>
  );
}

export default Star;
