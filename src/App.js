import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Private from "./components/Private/Private";
import Shell from "./components/Shell/Shell";
import Unlock from "./components/Unlock/Unlock";
import pages from "./data/pages";
import useAuth from "./hooks/useAuth";
import Login from "./pages/Login/Login";
import Overview from "./pages/Overview/Overview";
import Soon from "./pages/Soon/Soon";

function App() {
  const { enter } = useAuth();
  const [opening, setOpening] = useState(null);

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login onUnlock={setOpening} />} />
        <Route element={<Private />}>
          <Route element={<Shell />}>
            <Route path="/" element={<Overview />} />
            {pages.slice(1).map(({ path, name }) => (
              <Route key={path} path={`${path}/*`} element={<Soon title={name} />} />
            ))}
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {opening && (
        <Unlock star={opening.star} onCovered={() => enter(opening.user)} onDone={() => setOpening(null)} />
      )}
    </>
  );
}

export default App;
