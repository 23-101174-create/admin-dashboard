import { useEffect, useState } from "react";
import { LuCircleAlert, LuUpload } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Dialog from "../../components/Dialog/Dialog";
import Field from "../../components/Field/Field";
import ToolIcon from "../../components/ToolIcon/ToolIcon";
import { checkFile, imageTypes } from "../../data/storage";
import { makeSlug } from "../../data/text";
import { saveTool } from "../../data/tools";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";

const types = [...imageTypes, "image/svg+xml"];

function ToolForm({ tools, tool, onSaved, onClose }) {
  const { busy, save } = useSave();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [wrong, setWrong] = useState("");
  const form = useForm(tool || { name: "", category: "Design" }, ({ id, name }) => {
    const others = tools.filter((other) => other.id !== id);
    return {
      name:
        (!name.trim() && "Write the name of the tool.") ||
        (!makeSlug(name) && "Use English letters or numbers.") ||
        (others.some((other) => other.slug === makeSlug(name)) && "You already have this tool."),
    };
  });

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const choose = (event) => {
    const [picked] = event.target.files;
    event.target.value = "";
    if (!picked) return;
    const problem = checkFile(picked, types, "an SVG, PNG, JPG or WebP image");
    setWrong(problem);
    if (!problem) setFile(picked);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    const done = tool ? "Changes saved" : `${form.values.name.trim()} was added`;
    if (await save(() => saveTool(tools, { ...form.values, file }), done)) onSaved();
  };

  return (
    <Dialog side title={tool ? "Edit tool" : "Add tool"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field label="Name" placeholder="For example Figma" maxLength={40} {...form.field("name")} />
        <Field as="select" label="Group" {...form.field("category")}>
          <option>Design</option>
          <option>Build</option>
        </Field>
        <div className="field">
          <span className="field-label">
            Logo <em>optional</em>
          </span>
          <div className="tool-logo">
            <span className="tool-icon">
              <ToolIcon tool={{ ...tool, icon_url: preview || tool?.icon_url }} />
            </span>
            <label className="button quiet tool-choose">
              <LuUpload aria-hidden="true" />
              {file || tool ? "Change logo" : "Choose logo"}
              <input type="file" className="sr-only" accept={types.join()} onChange={choose} />
            </label>
          </div>
          {wrong && (
            <p className="field-error" role="alert">
              <LuCircleAlert aria-hidden="true" />
              {wrong}
            </p>
          )}
          <p className="field-hint">SVG, PNG, JPG or WebP, up to 5 MB</p>
        </div>
        <div className="dialog-actions">
          <Button look="quiet" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" busy={busy} disabled={tool && !form.changed && !file}>
            {busy ? "Saving" : tool ? "Save changes" : "Add tool"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default ToolForm;
