import { LuTrash2 } from "react-icons/lu";
import useSave from "../../hooks/useSave";
import Button from "../Button/Button";
import Dialog from "./Dialog";

function Confirm({ title, action, keep = "Keep it", done, onConfirm, onClose, children }) {
  const { busy, save } = useSave();

  const confirm = async () => {
    if (await save(onConfirm, done)) onClose();
  };

  return (
    <Dialog title={title} onClose={onClose} busy={busy}>
      {children}
      <div className="dialog-actions">
        <Button look="quiet" onClick={onClose} disabled={busy}>
          {keep}
        </Button>
        <Button look="danger" icon={LuTrash2} onClick={confirm} busy={busy}>
          {busy ? "Deleting" : action}
        </Button>
      </div>
    </Dialog>
  );
}

export default Confirm;
