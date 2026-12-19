import { LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Field from "../../components/Field/Field";
import Tags from "../../components/Tags/Tags";
import { saveService } from "../../data/services";
import { isLink, makeSlug } from "../../data/text";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";

const blank = { name: "", description: "", deliverables: [], category_id: "", link_label: "", link_url: "", status: "published" };

function ServiceForm({ services, categories, service, onSaved, onCancel, onDelete }) {
  const { busy, save } = useSave();
  const form = useForm(service || blank, ({ id, name, description, deliverables, link_label, link_url }) => {
    const others = services.filter((other) => other.id !== id);
    const link = (link_url || "").trim();
    return {
      name:
        (!name.trim() && "Write the name of the service.") ||
        (!makeSlug(name) && "Use English letters or numbers.") ||
        (others.some((other) => other.slug === makeSlug(name) || other.name.toLowerCase() === name.trim().toLowerCase()) &&
          "You already have this service."),
      description: !(description || "").trim() && "Write one or two sentences about it.",
      deliverables: !deliverables.length && "Add at least one thing.",
      link_label: link && !(link_label || "").trim() && "Write the words on the button.",
      link_url:
        ((link_label || "").trim() && !link && "Write where the button goes.") ||
        (link && !link.startsWith("/") && !isLink(link) && "Start with / for your website or https:// for another one."),
    };
  });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    let row = null;
    const done = service ? "Changes saved" : `${form.values.name.trim()} was added`;
    const action = async () => {
      row = await saveService(services, form.values);
    };
    if (await save(action, done)) onSaved(row.id);
  };

  return (
    <form className="service-form" onSubmit={submit} noValidate>
      <Field label="Name" placeholder="For example Motion Design" maxLength={60} {...form.field("name")} />
      <Field
        as="textarea"
        label="Description"
        placeholder="What you do and what people get"
        maxLength={300}
        {...form.field("description")}
      />
      <Tags
        label="What is included"
        placeholder="Write one and press Enter"
        value={form.values.deliverables}
        error={form.errors.deliverables}
        onChange={(value) => form.set("deliverables", value)}
      />
      <div className="two">
        <Field as="select" label="Status" {...form.field("status")}>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </Field>
        <Field as="select" label="Category" optional {...form.field("category_id")}>
          <option value="">No category</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Field>
      </div>
      <div className="two">
        <Field label="Button text" optional placeholder="View related work" maxLength={40} {...form.field("link_label")} />
        <Field label="Button link" optional placeholder="/projects or https://" maxLength={300} {...form.field("link_url")} />
      </div>
      <div className="service-actions">
        <Button type="submit" busy={busy} disabled={service && !form.changed}>
          {busy ? "Saving" : service ? "Save changes" : "Add service"}
        </Button>
        {service ? (
          <Button look="quiet" icon={LuTrash2} onClick={onDelete} disabled={busy}>
            Delete service
          </Button>
        ) : (
          <Button look="quiet" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export default ServiceForm;
