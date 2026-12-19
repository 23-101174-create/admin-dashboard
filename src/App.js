import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Private from "./components/Private/Private";
import Shell from "./components/Shell/Shell";
import Toast from "./components/Toast/Toast";
import Unlock from "./components/Unlock/Unlock";
import pages from "./data/pages";
import useAuth from "./hooks/useAuth";
import Categories from "./pages/Categories/Categories";
import Login from "./pages/Login/Login";
import Overview from "./pages/Overview/Overview";
import Skills from "./pages/Skills/Skills";
import Soon from "./pages/Soon/Soon";

function App() {
  const { enter } = useAuth();
  const [opening, setOpening] = useState(null);

  return (
    <Toast>
      <Routes>
        <Route path="/login" element={<Login onUnlock={setOpening} />} />
        <Route element={<Private />}>
          <Route element={<Shell />}>
            <Route path="/" element={<Overview />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/categories/new" element={<Categories />} />
            <Route path="/skills" element={<Skills />} />
            {pages.filter(({ ready }) => !ready).map(({ path, name }) => (
              <Route key={path} path={`${path}/*`} element={<Soon title={name} />} />
            ))}
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {opening && (
        <Unlock star={opening.star} onCovered={() => enter(opening.user)} onDone={() => setOpening(null)} />
      )}
    </Toast>
  );
}

export default App;
