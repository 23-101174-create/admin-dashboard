import { useState } from "react";
import Button from "../../components/Button/Button";
import Dialog from "../../components/Dialog/Dialog";
import Field from "../../components/Field/Field";
import { saveCategory } from "../../data/categories";
import { makeSlug } from "../../data/text";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";

function CategoryForm({ categories, category, onSaved, onClose }) {
  const { busy, save } = useSave();
  const [ownSlug, setOwnSlug] = useState(!!category);
  const start = category
    ? { ...category, projects: undefined, place: categories.findIndex((item) => item.id === category.id) + 1 }
    : { name: "", slug: "", description: "", place: categories.length + 1 };

  const form = useForm(start, ({ name, slug, place }) => {
    const others = categories.filter((item) => item.id !== category?.id);
    const address = makeSlug(slug);
    return {
      name:
        (!name.trim() && "Write a name for the category.") ||
        (others.some((item) => item.name.toLowerCase() === name.trim().toLowerCase()) && "You already have this category."),
      slug:
        (!address && "Write an address with English letters or numbers.") ||
        (others.some((item) => item.slug === address) && "Another category has this address."),
      place: !(Number(place) >= 1) && "Write a number from 1.",
    };
  });

  const rename = (event) => {
    form.set("name", event.target.value);
    if (!ownSlug) form.set("slug", makeSlug(event.target.value));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    const values = { ...form.values, slug: makeSlug(form.values.slug) };
    const done = category ? "Changes saved" : `${values.name.trim()} was added`;
    if (await save(() => saveCategory(categories, values), done)) onSaved();
  };

  return (
    <Dialog side title={category ? "Edit category" : "Add category"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field label="Name" placeholder="For example Posters" maxLength={60} {...form.field("name")} onChange={rename} />
        <Field
          label="Address"
          prefix="/categories/"
          placeholder="made-from-the-name"
          maxLength={60}
          {...form.field("slug")}
          onChange={(event) => {
            setOwnSlug(true);
            form.set("slug", event.target.value);
          }}
        />
        <Field
          as="textarea"
          label="Description"
          optional
          placeholder="One sentence about this kind of work"
          maxLength={220}
          {...form.field("description")}
        />
        <Field label="Place in the list" type="number" min="1" {...form.field("place")} />
        <div className="dialog-actions">
          <Button look="quiet" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" busy={busy} disabled={category && !form.changed}>
            {busy ? "Saving" : category ? "Save changes" : "Add category"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default CategoryForm;
