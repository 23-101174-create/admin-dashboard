import { useState } from "react";
import { SiBlender, SiElementor, SiFigma, SiGithub, SiNetlify, SiReact, SiSupabase, SiWordpress } from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import Star from "../Star/Star";

const icons = { SiBlender, SiElementor, SiFigma, SiGithub, SiNetlify, SiReact, SiSupabase, SiWordpress, VscVscode };
const colors = { SiElementor: "#92003b", SiSupabase: "#3ecf8e", VscVscode: "#007acc" };

function ToolIcon({ tool }) {
  const [failed, setFailed] = useState(null);
  const Icon = icons[tool.icon_name] || Star;

  if (tool.icon_url && failed !== tool.icon_url) {
    return <img src={tool.icon_url} alt="" onError={() => setFailed(tool.icon_url)} />;
  }
  return <Icon aria-hidden="true" style={{ color: tool.brand_color || colors[tool.icon_name] }} />;
}

export default ToolIcon;
