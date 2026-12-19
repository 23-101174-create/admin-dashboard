import { useMemo, useState } from "react";
import { LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Confirm from "../../components/Dialog/Confirm";
import Dialog from "../../components/Dialog/Dialog";
import Field from "../../components/Field/Field";
import IconButton from "../../components/IconButton/IconButton";
import Sortable from "../../components/Sortable/Sortable";
import { saveCourseProjects } from "../../data/education";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";

function ProjectForm({ list, text, onSave, onClose }) {
  const { busy, save } = useSave();
  const form = useForm({ name: text || "" }, ({ name }) => ({
    name:
      (!name.trim() && "Write the name of the project.") ||
      (name.trim() !== text && list.includes(name.trim()) && "It's already in the list."),
  }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    const name = form.values.name.trim();
    const next = text ? list.map((item) => (item === text ? name : item)) : [...list, name];
    if (await save(() => onSave(next), text ? "Changes saved" : "The project was added")) onClose();
  };

  return (
    <Dialog title={text ? "Edit course project" : "Add course project"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field label="Project" maxLength={140} {...form.field("name")} />
        <div className="dialog-actions">
          <Button look="quiet" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" busy={busy} disabled={!form.changed}>
            {busy ? "Saving" : "Save"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function CourseProjects({ record, onChange }) {
  const { save } = useSave();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const list = record.course_projects;
  const items = useMemo(() => list.map((name) => ({ id: name, name })), [list]);

  const write = async (next) => {
    await saveCourseProjects(record.id, next);
    await onChange();
  };

  return (
    <section className="course">
      <div className="course-head">
        <h2>Course projects</h2>
        <Button look="quiet" icon={LuPlus} onClick={() => setEditing({})}>
          Add
        </Button>
      </div>
      {!list.length && <p>No course projects here yet.</p>}
      <Sortable
        items={items}
        name={({ name }) => name}
        itemClass="course-item"
        onSort={(next) => save(() => write(next.map(({ name }) => name)), "New order saved")}
      >
        {({ name }) => (
          <>
            <span>{name}</span>
            <IconButton icon={LuPencil} label={`Edit ${name}`} onClick={() => setEditing({ name })} />
            <IconButton icon={LuTrash2} label={`Delete ${name}`} onClick={() => setDeleting(name)} />
          </>
        )}
      </Sortable>
      {editing && <ProjectForm list={list} text={editing.name} onSave={write} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm
          title="Delete this project?"
          action="Delete project"
          done="The project was deleted"
          onConfirm={() => write(list.filter((name) => name !== deleting))}
          onClose={() => setDeleting(null)}
        >
          <p>"{deleting}" will be removed from your resume. You can't undo this.</p>
        </Confirm>
      )}
    </section>
  );
}

export default CourseProjects;
