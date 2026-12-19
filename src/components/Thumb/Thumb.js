import { useState } from "react";
import Star from "../Star/Star";
import "./Thumb.css";

function Thumb({ src, alt = "", className = "" }) {
  const [failed, setFailed] = useState(null);

  return (
    <span className={`thumb ${className}`}>
      {src && failed !== src ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} />
      ) : (
        <Star className="thumb-star" />
      )}
    </span>
  );
}

export default Thumb;
