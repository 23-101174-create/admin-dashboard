import { useEffect, useRef, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { LuMail, LuMailOpen, LuSearch } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Confirm from "../../components/Dialog/Confirm";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Search from "../../components/Search/Search";
import Status from "../../components/Status/Status";
import Tabs from "../../components/Tabs/Tabs";
import { changeMessage, deleteMessage, getMessages, subjectOf } from "../../data/messages";
import { day, matches } from "../../data/text";
import useQuery from "../../hooks/useQuery";
import useSave from "../../hooks/useSave";
import Letter from "./Letter";
import "./Messages.css";

const views = {
  all: () => true,
  unread: (message) => !message.is_read,
  resolved: (message) => message.is_resolved,
};

function Messages() {
  const { status, data, retry, setData } = useQuery(getMessages);
  const { refreshUnread } = useOutletContext();
  const { busy, save } = useSave();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState("all");
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);
  const reading = useRef(null);

  const messages = data || [];
  const message = messages.find(({ id }) => String(id) === params.get("open"));
  const unread = messages.filter(views.unread).length;
  const found = messages.filter(
    (item) =>
      (views[view](item) || item.id === message?.id) &&
      matches(`${item.name} ${item.email} ${subjectOf(item)} ${item.message}`, search),
  );

  const open = (id) => setParams(id ? { open: String(id) } : {});

  const change = async (item, values, text) => {
    const done = await save(() => changeMessage(item.id, values), text);
    if (!done) return false;
    setData(messages.map((other) => (other.id === item.id ? { ...other, ...values } : other)));
    refreshUnread();
    return true;
  };

  useEffect(() => {
    if (!message || message.is_read || reading.current === message.id) return;
    reading.current = message.id;
    change(message, { is_read: true });
  });

  const update = async (values, text) => {
    if ((await change(message, values, text)) && values.is_read === false) open(null);
  };

  const close = () => {
    reading.current = null;
    open(null);
  };

  const pick = (id) => {
    reading.current = null;
    open(id);
  };

  const remove = async () => {
    await deleteMessage(deleting.id);
    setData(messages.filter(({ id }) => id !== deleting.id));
    refreshUnread();
    close();
  };

  return (
    <div className={`mail-page ${message ? "reading" : ""}`}>
      <PageHead title="Contact messages" lead={data && (messages.length ? `${unread} unread` : "No messages yet")} />

      {status === "loading" && <Waiting rows={5} height={94} />}
      {status === "error" && <Failed what="The messages" retry={retry} />}
      {status === "ready" && !messages.length && (
        <Notice icon={LuMailOpen} title="The inbox is empty">
          <p>When someone writes to you from the Contact page, the message will be here.</p>
        </Notice>
      )}
      {messages.length > 0 && (
        <>
          <div className="mail-bar">
            <Search label="Search messages" value={search} onChange={setSearch} />
            <Tabs
              label="Which messages"
              value={view}
              onChange={setView}
              options={[
                { value: "all", name: "All" },
                { value: "unread", name: "Unread" },
                { value: "resolved", name: "Resolved" },
              ]}
            />
          </div>
          <div className="mail">
            {found.length ? (
              <ul className="mail-list">
                {found.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={item.is_read ? "" : "new"}
                      aria-current={item.id === message?.id ? "true" : undefined}
                      onClick={() => pick(item.id)}
                    >
                      <i aria-hidden="true" />
                      <span className="mail-who">
                        {!item.is_read && <span className="sr-only">Unread, </span>}
                        {item.name}
                      </span>
                      <time dateTime={item.created_at}>{day(item.created_at, false)}</time>
                      <span className="mail-subject">{subjectOf(item)}</span>
                      <span className="mail-text">{item.message}</span>
                      {item.is_resolved && <Status look="done">Resolved</Status>}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mail-list">
                <Notice icon={LuSearch} title="Nothing here">
                  <p>No message matches what you chose.</p>
                  <Button
                    look="second"
                    onClick={() => {
                      setSearch("");
                      setView("all");
                    }}
                  >
                    Show all
                  </Button>
                </Notice>
              </div>
            )}
            {message ? (
              <Letter
                message={message}
                busy={busy}
                onClose={close}
                onChange={update}
                onDelete={() => setDeleting(message)}
              />
            ) : (
              <div className="mail-none">
                <LuMail aria-hidden="true" />
                <p>Choose a message to read it here.</p>
              </div>
            )}
          </div>
        </>
      )}

      {deleting && (
        <Confirm
          title="Delete this message?"
          action="Delete message"
          done="The message was deleted"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        >
          <p>"{subjectOf(deleting)}" will be removed for good. You can't undo this.</p>
        </Confirm>
      )}
    </div>
  );
}

export default Messages;
