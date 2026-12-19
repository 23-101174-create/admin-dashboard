import { motion } from "framer-motion";
import { LuChevronLeft, LuChevronRight, LuPencil, LuTrash2 } from "react-icons/lu";
import IconButton from "../../components/IconButton/IconButton";
import ToolIcon from "../../components/ToolIcon/ToolIcon";
import { matches } from "../../data/text";

const usedIn = (count) => (count ? `Used in ${count} ${count === 1 ? "project" : "projects"}` : "Not used in a project");

function ToolList({ tools, search, empty, onSort, onEdit, onDelete }) {
  const found = tools.filter((tool) => matches(tool.name, search));
  if (!found.length) return empty;

  const move = (tool, by) => {
    const group = tools.filter((other) => other.category === tool.category);
    const other = group[group.indexOf(tool) + by];
    const next = [...tools];
    next[tools.indexOf(tool)] = other;
    next[tools.indexOf(other)] = tool;
    onSort(next);
  };

  return ["Design", "Build"].map((name) => {
    const group = found.filter((tool) => tool.category === name);
    if (!group.length) return null;
    return (
      <section className="tool-group" key={name}>
        <h2>{name}</h2>
        <ul>
          {group.map((tool, i) => (
            <motion.li key={tool.id} layout="position" className="tool" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
              <span className="tool-icon">
                <ToolIcon tool={tool} />
              </span>
              <h3>{tool.name}</h3>
              <p>{usedIn(tool.used)}</p>
              <div className="tool-actions">
                <IconButton icon={LuPencil} label={`Edit ${tool.name}`} onClick={() => onEdit(tool)} />
                <IconButton icon={LuTrash2} label={`Delete ${tool.name}`} onClick={() => onDelete(tool)} />
                {!search && (
                  <>
                    <IconButton
                      icon={LuChevronLeft}
                      label={`Move ${tool.name} back`}
                      disabled={!i}
                      onClick={() => move(tool, -1)}
                    />
                    <IconButton
                      icon={LuChevronRight}
                      label={`Move ${tool.name} forward`}
                      disabled={i === group.length - 1}
                      onClick={() => move(tool, 1)}
                    />
                  </>
                )}
              </div>
            </motion.li>
          ))}
        </ul>
      </section>
    );
  });
}

export default ToolList;
