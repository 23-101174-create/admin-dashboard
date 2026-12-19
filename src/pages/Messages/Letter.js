import { LuArrowLeft, LuCheck, LuMail, LuRefreshCw, LuReply, LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import IconButton from "../../components/IconButton/IconButton";
import Status from "../../components/Status/Status";
import { subjectOf } from "../../data/messages";

const when = (date) => new Date(date).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });

function Letter({ message, busy, onClose, onChange, onDelete }) {
  const subject = subjectOf(message);
  const reply = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${subject}`)}`;

  return (
    <article className="letter" key={message.id}>
      <button type="button" className="letter-back" onClick={onClose}>
        <LuArrowLeft aria-hidden="true" />
        All messages
      </button>
      <header>
        <h2>{subject}</h2>
        <Status look="done">{message.is_resolved ? "Resolved" : "Read"}</Status>
      </header>
      <div>
        <h3>{message.name}</h3>
        <p className="letter-from">
          {message.email}, {when(message.created_at)}
        </p>
        {message.subject && message.project_type && <p className="letter-from">About {message.project_type}</p>}
      </div>
      <p className="letter-text">{message.message}</p>
      <div className="letter-actions">
        <Button icon={LuReply} href={reply}>
          Reply by email
        </Button>
        {message.is_resolved ? (
          <Button
            look="quiet"
            icon={LuRefreshCw}
            disabled={busy}
            onClick={() => onChange({ is_resolved: false }, "The message is open again")}
          >
            Open again
          </Button>
        ) : (
          <Button
            look="second"
            icon={LuCheck}
            disabled={busy}
            onClick={() => onChange({ is_resolved: true, is_read: true }, "Marked as resolved")}
          >
            Mark as resolved
          </Button>
        )}
        <Button
          look="quiet"
          icon={LuMail}
          disabled={busy}
          onClick={() => onChange({ is_read: false, is_resolved: false }, "Marked as unread")}
        >
          Mark as unread
        </Button>
        <IconButton icon={LuTrash2} label="Delete message" disabled={busy} onClick={onDelete} />
      </div>
    </article>
  );
}

export default Letter;
