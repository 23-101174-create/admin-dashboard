import { useEffect, useState } from "react";

const read = () => ({ w: document.documentElement.clientWidth, h: window.innerHeight });

function useWindowSize() {
  const [size, setSize] = useState(read);

  useEffect(() => {
    const update = () => setSize(read());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return size;
}

export default useWindowSize;
