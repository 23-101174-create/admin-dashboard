import { useEffect } from "react";

const question = "You have changes that are not saved. Leave without saving?";

function useLeaveWarning(changed) {
  useEffect(() => {
    if (!changed) return undefined;

    const unload = (event) => event.preventDefault();
    const click = (event) => {
      const link = event.target.closest("a[href]");
      if (!link || link.target === "_blank" || link.getAttribute("href").startsWith("#")) return;
      if (!window.confirm(question)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [changed]);
}

export default useLeaveWarning;
