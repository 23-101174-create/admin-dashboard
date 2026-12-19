import {
  LuBriefcase,
  LuFolderOpen,
  LuGraduationCap,
  LuIdCard,
  LuLayoutDashboard,
  LuMail,
  LuPenTool,
  LuSettings,
  LuShapes,
} from "react-icons/lu";

const pages = [
  { path: "/", name: "Overview", icon: LuLayoutDashboard, ready: true },
  { path: "/projects", name: "Projects", icon: LuFolderOpen, ready: true },
  { path: "/categories", name: "Categories", icon: LuShapes, ready: true },
  { path: "/skills", name: "Skills & Tools", icon: LuPenTool, ready: true },
  { path: "/services", name: "Services", icon: LuBriefcase, ready: true },
  { path: "/education", name: "Education", icon: LuGraduationCap, ready: true },
  { path: "/experience", name: "Work Experience", icon: LuIdCard, ready: true },
  { path: "/messages", name: "Contact Messages", icon: LuMail },
  { path: "/settings", name: "Settings", icon: LuSettings, ready: true },
];

export default pages;
