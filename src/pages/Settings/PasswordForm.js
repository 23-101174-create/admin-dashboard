import { useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Dialog from "../../components/Dialog/Dialog";
import Field from "../../components/Field/Field";
import { changePassword } from "../../data/auth";
import useForm from "../../hooks/useForm";
import useSave from "../../hooks/useSave";
import useToast from "../../hooks/useToast";

const problems = {
  current: ["current", "This is not your current password."],
  weak_password: ["next", "This password is too easy to guess. Make it longer."],
  same_password: ["next", "Choose a password you don't use now."],
};

function PasswordForm({ onClose }) {
  const toast = useToast();
  const { busy, save } = useSave();
  const [shown, setShown] = useState(false);
  const [wrong, setWrong] = useState({});
  const form = useForm({ current: "", next: "", again: "" }, ({ current, next, again }) => ({
    current: !current && "Write the password you use now.",
    next: next.length < 10 && "Use 10 letters, numbers or signs at least.",
    again: again !== next && "The two passwords are not the same.",
  }));

  const submit = async (event) => {
    event.preventDefault();
    setWrong({});
    if (!form.check(event.currentTarget)) return;
    await save(async () => {
      const problem = await changePassword(form.values.current, form.values.next);
      if (problem) {
        const [name, text] = problems[problem];
        setWrong({ [name]: text });
        return;
      }
      toast("Your password was changed");
      onClose();
    });
  };

  const field = (name) => {
    const input = form.field(name);
    return { ...input, error: input.error || wrong[name], type: shown ? "text" : "password" };
  };

  return (
    <Dialog side title="Change password" onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field label="Current password" autoComplete="current-password" {...field("current")} />
        <Field label="New password" autoComplete="new-password" {...field("next")} />
        <Field label="New password again" autoComplete="new-password" {...field("again")} />
        <div>
          <Button look="quiet" icon={shown ? LuEyeOff : LuEye} onClick={() => setShown(!shown)} aria-pressed={shown}>
            {shown ? "Hide passwords" : "Show passwords"}
          </Button>
        </div>
        <div className="dialog-actions">
          <Button look="quiet" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" busy={busy}>
            {busy ? "Saving" : "Change password"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default PasswordForm;
