import { useState } from "react";
import Confirm from "../../components/Dialog/Confirm";
import Field from "../../components/Field/Field";
import { deleteCategory } from "../../data/categories";

function DeleteCategory({ categories, category, onDeleted, onClose }) {
  const others = categories.filter((item) => item.id !== category.id);
  const [target, setTarget] = useState(others[0]?.id);
  const count = category.projects.length;

  const remove = async () => {
    await deleteCategory(category.id, count ? Number(target) : null);
    onDeleted();
  };

  if (!count) {
    return (
      <Confirm
        title={`Delete ${category.name}?`}
        action="Delete category"
        done={`${category.name} was deleted`}
        onConfirm={remove}
        onClose={onClose}
      >
        <p>It has no projects. You can't undo this.</p>
      </Confirm>
    );
  }

  return (
    <Confirm
      title={`${category.name} has ${count} ${count === 1 ? "project" : "projects"}`}
      action="Move and delete"
      keep="Cancel"
      done={`${category.name} was deleted`}
      onConfirm={remove}
      onClose={onClose}
    >
      <p>Choose where to move them, then the category is deleted. No project is lost.</p>
      <Field as="select" label="Move the projects to" value={target} onChange={(event) => setTarget(event.target.value)}>
        {others.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Field>
    </Confirm>
  );
}

export default DeleteCategory;
