import { useState } from "react";
import { motion } from "framer-motion";
import { LuChevronLeft, LuChevronRight, LuCircleAlert, LuRefreshCw, LuStar, LuTrash2, LuUpload } from "react-icons/lu";
import IconButton from "../../components/IconButton/IconButton";
import Thumb from "../../components/Thumb/Thumb";
import { imageTypes } from "../../data/storage";

function FileInput({ multiple, label, onFiles }) {
  return (
    <input
      type="file"
      className="sr-only"
      accept={imageTypes.join()}
      multiple={multiple}
      aria-label={label}
      onChange={(event) => {
        onFiles([...event.target.files]);
        event.target.value = "";
      }}
    />
  );
}

function Images({ album, error }) {
  const { images, problems, add, replace, retry, remove, move, cover, caption } = album;
  const [over, setOver] = useState(false);
  const [dragged, setDragged] = useState(null);

  const drop = (event) => {
    event.preventDefault();
    setOver(false);
    if (event.dataTransfer.files.length) add(event.dataTransfer.files);
  };

  return (
    <>
      <ul className="shots">
        {images.map((image, i) => {
          const name = image.caption || image.name || `image ${i + 1}`;
          const waiting = image.progress != null;
          return (
            <motion.li
              key={image.key}
              layout
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className={`shot ${image.is_cover ? "cover" : ""} ${dragged === i ? "dragged" : ""}`}
            >
              <div
                className="shot-image"
                draggable={!waiting}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  setDragged(i);
                }}
                onDragEnter={() => {
                  if (dragged === null || dragged === i) return;
                  move(dragged, i);
                  setDragged(i);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDragEnd={() => setDragged(null)}
              >
                <Thumb src={image.preview || image.image_url} alt={name} />
                {image.is_cover && <b>Cover</b>}
                {waiting && (
                  <div className="shot-progress" role="progressbar" aria-label={`Uploading ${name}`} aria-valuenow={image.progress}>
                    <strong>{image.progress}%</strong>
                    <span>
                      <i style={{ width: `${image.progress}%` }} />
                    </span>
                  </div>
                )}
                {image.failed && (
                  <div className="shot-failed" role="alert">
                    <p>{image.failed}</p>
                    <button type="button" onClick={() => retry(image)}>
                      Try again
                    </button>
                  </div>
                )}
              </div>
              <div className="box">
                <input
                  value={image.caption || ""}
                  placeholder="What it shows"
                  aria-label={`What ${name} shows`}
                  maxLength={120}
                  onChange={(event) => caption(image, event.target.value)}
                />
              </div>
              <div className="shot-actions">
                <IconButton icon={LuStar} label="Use as the cover" disabled={image.is_cover} onClick={() => cover(image)} />
                <IconButton icon={LuChevronLeft} label="Move back" disabled={!i} onClick={() => move(i, i - 1)} />
                <IconButton
                  icon={LuChevronRight}
                  label="Move forward"
                  disabled={i === images.length - 1}
                  onClick={() => move(i, i + 1)}
                />
                <label className="icon-button" title="Replace">
                  <LuRefreshCw aria-hidden="true" />
                  <FileInput label={`Replace ${name}`} onFiles={(files) => replace(image, files)} />
                </label>
                <IconButton icon={LuTrash2} label="Remove" onClick={() => remove(image)} />
              </div>
            </motion.li>
          );
        })}
        <li className={`drop ${images.length ? "" : "empty"} ${over ? "over" : ""} ${error ? "bad" : ""}`}>
          <label
            onDragOver={(event) => {
              event.preventDefault();
              if (dragged === null) setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={drop}
          >
            <LuUpload aria-hidden="true" />
            <strong>{images.length ? "Add images" : "Drop images here or choose files"}</strong>
            <small>PNG, JPG or WebP, up to 5 MB each</small>
            <FileInput multiple label="Choose images" onFiles={add} />
          </label>
        </li>
      </ul>
      {[error, ...problems].filter(Boolean).map((problem) => (
        <p className="field-error" role="alert" key={problem}>
          <LuCircleAlert aria-hidden="true" />
          {problem}
        </p>
      ))}
    </>
  );
}

export default Images;
