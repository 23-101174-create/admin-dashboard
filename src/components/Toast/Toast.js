import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LuCheck, LuCircleAlert } from "react-icons/lu";
import { ToastContext } from "../../hooks/useToast";
import "./Toast.css";

function Toast({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const last = useRef(0);
  const layer = useRef(null);

  const show = useCallback((text, look = "good") => {
    clearTimeout(timer.current);
    last.current += 1;
    if (layer.current.matches(":popover-open")) layer.current.hidePopover();
    layer.current.showPopover();
    setToast({ id: last.current, text, look });
    timer.current = setTimeout(() => setToast(null), look === "wrong" ? 7000 : 3500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toasts" ref={layer} popover="manual" role="status">
        <AnimatePresence mode="popLayout">
          {toast && (
            <motion.p
              key={toast.id}
              className={`toast ${toast.look}`}
              initial={{ opacity: 0, y: 40, rotate: 3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
            >
              {toast.look === "wrong" ? <LuCircleAlert aria-hidden="true" /> : <LuCheck aria-hidden="true" />}
              {toast.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export default Toast;
