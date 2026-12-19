import Button from "../../components/Button/Button";
import Dialog from "../../components/Dialog/Dialog";
import Field from "../../components/Field/Field";
import Tags from "../../components/Tags/Tags";
import { saveEducation } from "../../data/education";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";

const blank = { institution: "", faculty: "", major: "", status: "", expected_graduation: "", summary: "", skills: [] };

function EducationForm({ records, record, onSaved, onClose }) {
  const { busy, save } = useSave();
  const form = useForm(record || blank, ({ institution, major, expected_graduation }) => {
    const year = Number(expected_graduation);
    return {
      institution: !institution.trim() && "Write the name of the place.",
      major: !(major || "").trim() && "Write what you study there.",
      expected_graduation: expected_graduation && !(year >= 1950 && year <= 2100) && "Write a year like 2027.",
    };
  });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    const done = record ? "Changes saved" : `${form.values.institution.trim()} was added`;
    if (await save(() => saveEducation(records, form.values), done)) onSaved();
  };

  return (
    <Dialog side title={record ? "Edit education" : "Add education"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field label="Place" placeholder="University, school or course" maxLength={120} {...form.field("institution")} />
        <Field label="Field of study" placeholder="For example UI/UX Design" maxLength={120} {...form.field("major")} />
        <Field label="Faculty" optional maxLength={120} {...form.field("faculty")} />
        <div className="two">
          <Field
            label="Graduation year"
            optional
            type="number"
            min="1950"
            max="2100"
            {...form.field("expected_graduation")}
          />
          <Field label="Status" optional placeholder="University student" maxLength={60} {...form.field("status")} />
        </div>
        <Field as="textarea" label="Summary" optional maxLength={300} {...form.field("summary")} />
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
            {busy ? "Saving" : record ? "Save changes" : "Add education"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default EducationForm;
