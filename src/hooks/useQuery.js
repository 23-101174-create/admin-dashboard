import { useCallback, useEffect, useRef, useState } from "react";

function useQuery(query) {
  const [state, setState] = useState({ status: "loading", data: null });
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const run = (latest.current += 1);
    setState({ status: "loading", data: null });
    query()
      .then((data) => run === latest.current && setState({ status: "ready", data }))
      .catch(() => run === latest.current && setState({ status: "error", data: null }));
    return () => {
      latest.current += 1;
    };
  }, [query, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const refresh = useCallback(async () => {
    const run = (latest.current += 1);
    try {
      const data = await query();
      if (run === latest.current) setState({ status: "ready", data });
    } catch {
      if (run === latest.current) setState({ status: "error", data: null });
    }
  }, [query]);

  const setData = useCallback((data) => setState({ status: "ready", data }), []);

  return { ...state, retry, refresh, setData };
}

export default useQuery;
