import Button from "../../components/Button/Button";
import Dialog from "../../components/Dialog/Dialog";
import Field from "../../components/Field/Field";
import { groupSkills, saveSkill } from "../../data/skills";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";

function SkillForm({ skills, skill, page, onSaved, onClose }) {
  const { busy, save } = useSave();
  const form = useForm(skill || { name: "", category: "", page }, ({ id, name, category, page: where }) => ({
    name:
      (!name.trim() && "Write the skill.") ||
      (skills.some(
        (other) => other.id !== id && other.page === where && other.name.toLowerCase() === name.trim().toLowerCase(),
      ) &&
        "This skill is already on that page."),
    category: !category.trim() && "Choose a group or write a new one.",
  }));
  const groups = groupSkills(skills.filter((other) => other.page === form.values.page));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    const done = skill ? "Changes saved" : `${form.values.name.trim()} was added`;
    if (await save(() => saveSkill(skills, form.values), done)) onSaved(form.values.page);
  };

  return (
    <Dialog side title={skill ? "Edit skill" : "Add skill"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field label="Skill" placeholder="For example Wireframing" maxLength={60} {...form.field("name")} />
        <Field as="select" label="Page" {...form.field("page")}>
          <option value="about">About page</option>
          <option value="resume">Resume</option>
        </Field>
        <Field
          label="Group"
          placeholder={groups[0] ? `For example ${groups[0]}` : "For example Design"}
          hint="Pick one from the list or write a new group."
          list="skill-groups"
          maxLength={60}
          {...form.field("category")}
        />
        <datalist id="skill-groups">
          {groups.map((group) => (
            <option key={group} value={group} />
          ))}
        </datalist>
        <div className="dialog-actions">
          <Button look="quiet" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" busy={busy} disabled={skill && !form.changed}>
            {busy ? "Saving" : skill ? "Save changes" : "Add skill"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default SkillForm;
