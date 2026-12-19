import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Private from "./components/Private/Private";
import Unlock from "./components/Unlock/Unlock";
import useAuth from "./hooks/useAuth";
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";

function App() {
  const { enter } = useAuth();
  const [opening, setOpening] = useState(null);

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login onUnlock={setOpening} />} />
        <Route element={<Private />}>
          <Route path="/" element={<Home />} />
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
