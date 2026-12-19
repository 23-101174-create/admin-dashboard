import { useEffect } from "react";

function useTitle(title) {
  useEffect(() => {
    document.title = `${title} | RAWDA Admin`;
  }, [title]);
}

export default useTitle;
