import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Private from "./components/Private/Private";
import Shell from "./components/Shell/Shell";
import Toast from "./components/Toast/Toast";
import Unlock from "./components/Unlock/Unlock";
import useAuth from "./hooks/useAuth";
import Categories from "./pages/Categories/Categories";
import Education from "./pages/Education/Education";
import Experience from "./pages/Experience/Experience";
import Login from "./pages/Login/Login";
import Messages from "./pages/Messages/Messages";
import Overview from "./pages/Overview/Overview";
import ProjectForm from "./pages/Projects/ProjectForm";
import ProjectPage from "./pages/Projects/ProjectPage";
import Projects from "./pages/Projects/Projects";
import Services from "./pages/Services/Services";
import Settings from "./pages/Settings/Settings";
import Skills from "./pages/Skills/Skills";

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
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/new" element={<ProjectForm key="new" />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="/projects/:slug/edit" element={<ProjectForm key="edit" />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/categories/new" element={<Categories />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/services" element={<Services />} />
            <Route path="/education" element={<Education />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/messages" element={<Messages />} />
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
