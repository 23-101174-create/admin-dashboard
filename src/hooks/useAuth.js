import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getAdmin, logOut, onLogOut } from "../data/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ status: "checking", user: null });

  const check = useCallback(() => {
    setAuth({ status: "checking", user: null });
    getAdmin()
      .then((user) => setAuth({ status: user ? "in" : "out", user }))
      .catch(() => setAuth({ status: "error", user: null }));
  }, []);

  useEffect(() => {
    check();
    return onLogOut(() => setAuth({ status: "out", user: null }));
  }, [check]);

  const enter = useCallback((user) => setAuth({ status: "in", user }), []);
  const leave = useCallback(async () => {
    await logOut();
    setAuth({ status: "out", user: null });
  }, []);

  const value = useMemo(() => ({ ...auth, check, enter, leave }), [auth, check, enter, leave]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth() {
  return useContext(AuthContext);
}

export default useAuth;
