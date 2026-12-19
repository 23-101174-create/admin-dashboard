import { LuPencil, LuPenTool, LuTrash2 } from "react-icons/lu";
import IconButton from "../../components/IconButton/IconButton";
import Notice from "../../components/Notice/Notice";
import Sortable from "../../components/Sortable/Sortable";
import { groupSkills } from "../../data/skills";
import { matches } from "../../data/text";

function SkillList({ skills, search, empty, onSort, onEdit, onDelete }) {
  const groups = groupSkills(skills).map((name) => ({
    name,
    skills: skills.filter((skill) => skill.category === name && matches(`${skill.name} ${name}`, search)),
  }));

  if (!skills.length) {
    return (
      <Notice icon={LuPenTool} title="No skills yet">
        <p>Add the first skill for this page.</p>
      </Notice>
    );
  }
  if (groups.every((group) => !group.skills.length)) return empty;

  const sort = (name, next) =>
    onSort(groups.flatMap((group) => (group.name === name ? next : group.skills)));

  return (
    <div className="skill-groups">
      {groups
        .filter((group) => group.skills.length)
        .map((group) => (
          <section key={group.name}>
            <h2>{group.name}</h2>
            <Sortable
              items={group.skills}
              name={(skill) => skill.name}
              itemClass="skill"
              locked={!!search}
              onSort={(next) => sort(group.name, next)}
            >
              {(skill) => (
                <>
                  <span>{skill.name}</span>
                  <IconButton icon={LuPencil} label={`Edit ${skill.name}`} onClick={() => onEdit(skill)} />
                  <IconButton icon={LuTrash2} label={`Delete ${skill.name}`} onClick={() => onDelete(skill)} />
                </>
              )}
            </Sortable>
          </section>
        ))}
    </div>
  );
}

export default SkillList;
