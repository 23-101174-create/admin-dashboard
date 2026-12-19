import Button from "../../components/Button/Button";
import Dialog from "../../components/Dialog/Dialog";
import Field from "../../components/Field/Field";
import Tags from "../../components/Tags/Tags";
import { saveExperience } from "../../data/experience";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";

const blank = {
  role: "",
  organization: "",
  kind: "",
  period: "",
  start_date: "",
  end_date: "",
  location: "",
  summary: "",
  highlights: "",
  skills: [],
};

function ExperienceForm({ records, record, onSaved, onClose }) {
  const { busy, save } = useSave();
  const start = record ? { ...record, highlights: record.highlights.join("\n") } : blank;
  const form = useForm(start, ({ role, organization, period, start_date, end_date }) => ({
    role: !role.trim() && "Write your role.",
    organization: !organization.trim() && "Write the name of the place.",
    period: !(period || "").trim() && "Write when it was, like Jul – Aug 2026.",
    end_date: start_date && end_date && end_date < start_date && "The end is before the start.",
  }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    const done = record ? "Changes saved" : `${form.values.role.trim()} was added`;
    if (await save(() => saveExperience(records, form.values), done)) onSaved();
  };

  return (
    <Dialog side title={record ? "Edit experience" : "Add experience"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field label="Role" placeholder="For example UI/UX Intern" maxLength={120} {...form.field("role")} />
        <Field label="Company or university" maxLength={120} {...form.field("organization")} />
        <div className="two">
          <Field label="When" placeholder="Jul – Aug 2026" maxLength={60} {...form.field("period")} />
          <Field label="Kind" optional placeholder="Internship" maxLength={60} {...form.field("kind")} />
          <Field label="Start" optional type="date" {...form.field("start_date")} />
          <Field label="End" optional type="date" {...form.field("end_date")} />
        </div>
        <Field label="Location" optional maxLength={80} {...form.field("location")} />
        <Field as="textarea" label="Summary" optional maxLength={400} {...form.field("summary")} />
        <Field
          as="textarea"
          label="What you did"
          optional
          hint="Put every point on its own line."
          maxLength={1200}
          {...form.field("highlights")}
        />
        <Tags
          label="Skills"
          optional
          placeholder="Write one and press Enter"
          value={form.values.skills}
          onChange={(value) => form.set("skills", value)}
        />
        <div className="dialog-actions">
          <Button look="quiet" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" busy={busy} disabled={record && !form.changed}>
            {busy ? "Saving" : record ? "Save changes" : "Add experience"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default ExperienceForm;
