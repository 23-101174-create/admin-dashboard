import { useEffect, useId, useRef } from "react";
import { LuX } from "react-icons/lu";
import IconButton from "../IconButton/IconButton";
import "./Dialog.css";

function Dialog({ title, side, busy, onClose, children }) {
  const dialog = useRef(null);
  const id = useId();

  useEffect(() => {
    const element = dialog.current;
    const before = document.activeElement;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = "";
      before?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`dialog ${side ? "side-dialog" : ""}`}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onMouseDown={(event) => event.target === dialog.current && !busy && onClose()}
    >
      <div className="dialog-body">
        <header>
          <h2 id={id}>{title}</h2>
          {side && <IconButton icon={LuX} label="Close" onClick={onClose} disabled={busy} />}
        </header>
        {children}
      </div>
    </dialog>
  );
}

export default Dialog;
