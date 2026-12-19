import { useEffect, useRef, useState } from "react";
import { LuLock, LuLogOut } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Field from "../../components/Field/Field";
import Failed from "../../components/Notice/Failed";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import { getProfile, saveProfile } from "../../data/profile";
import { isEmail, isLink } from "../../data/text";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import useLeaveWarning from "../../hooks/useLeaveWarning";
import useQuery from "../../hooks/useQuery";
import useSave from "../../hooks/useSave";
import Cv from "./Cv";
import PasswordForm from "./PasswordForm";
import "./Settings.css";

const parts = ["Profile", "Contact", "Resume", "Social links", "Account"];
const idOf = (part) => part.toLowerCase().replace(" ", "-");

function Part({ name, children }) {
  return (
    <section className="part" id={idOf(name)} aria-labelledby={`${idOf(name)}-title`}>
      <h2 id={`${idOf(name)}-title`}>{name}</h2>
      <div>{children}</div>
    </section>
  );
}

function SettingsForm({ data, refresh }) {
  const { leave } = useAuth();
  const { busy, save } = useSave();
  const [password, setPassword] = useState(false);
  const [near, setNear] = useState(parts[0]);
  const page = useRef(null);
  const form = useForm(data.values, (values) => ({
    full_name: !values.full_name.trim() && "Write your name.",
    email: !isEmail(values.email.trim()) && "Write an email like name@example.com.",
    ...Object.fromEntries(
      data.names.map((name) => [
        name,
        values[name].trim() && !isLink(values[name].trim()) && "Write the whole link, starting with https://",
      ]),
    ),
  }));
  useLeaveWarning(form.changed);

  useEffect(() => {
    const look = () => {
      const all = [...page.current.querySelectorAll(".part")];
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = all.filter((part) => part.getBoundingClientRect().top < window.innerHeight * 0.35);
      const current = atEnd && window.scrollY > 0 ? all[all.length - 1] : passed[passed.length - 1];
      setNear(parts.find((part) => idOf(part) === current?.id) || parts[0]);
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.check(event.currentTarget)) return;
    const values = Object.fromEntries(Object.entries(form.values).map(([name, text]) => [name, text.trim()]));
    if (await save(() => saveProfile(data.values, values, data.names), "Changes saved")) {
      form.reset(values);
      refresh();
    }
  };

  return (
    <>
      <form onSubmit={submit} noValidate ref={page}>
        <PageHead
          title="Settings"
          lead={form.changed ? "You have changes that are not saved." : "The same information visitors see on the website."}
        >
          <Button type="submit" busy={busy} disabled={!form.changed}>
            {busy ? "Saving" : "Save changes"}
          </Button>
        </PageHead>
        <div className="set">
          <nav aria-label="Settings">
            {parts.map((part) => (
              <a key={part} href={`#${idOf(part)}`} aria-current={near === part ? "true" : undefined}>
                {part}
              </a>
            ))}
          </nav>
          <div className="set-parts">
            <Part name="Profile">
              <div className="two">
                <Field label="Name" maxLength={80} autoComplete="name" {...form.field("full_name")} />
                <Field label="Title" maxLength={80} {...form.field("title")} />
              </div>
              <Field as="textarea" label="Introduction" maxLength={600} {...form.field("intro")} />
              <Field as="textarea" label="About me" maxLength={1200} {...form.field("bio")} />
              <Field as="textarea" label="My goal" maxLength={800} {...form.field("goal")} />
            </Part>
            <Part name="Contact">
              <div className="two">
                <Field label="Email" type="email" maxLength={120} {...form.field("email")} />
                <Field label="Phone" type="tel" optional maxLength={40} {...form.field("phone")} />
                <Field label="Location" optional maxLength={80} {...form.field("location")} />
                <Field label="University" optional maxLength={120} {...form.field("university")} />
              </div>
            </Part>
            <Part name="Resume">
              <Field as="textarea" label="Page introduction" maxLength={400} {...form.field("resume_intro")} />
              <Field as="textarea" label="Summary" maxLength={800} {...form.field("resume_summary")} />
              <Cv url={data.cv} onSaved={refresh} />
            </Part>
            <Part name="Social links">
              <div className="two">
                {data.names.map((name) => (
                  <Field key={name} label={name} optional type="url" placeholder="https://" maxLength={300} {...form.field(name)} />
                ))}
              </div>
            </Part>
            <Part name="Account">
              <div className="set-line">
                <div>
                  <h3>Password</h3>
                  <p>Change the password you log in with</p>
                </div>
                <Button look="quiet" icon={LuLock} onClick={() => setPassword(true)}>
                  Change password
                </Button>
              </div>
              <div className="set-line">
                <div>
                  <h3>Log out</h3>
                  <p>End this session on this computer</p>
                </div>
                <Button look="quiet" icon={LuLogOut} onClick={leave}>
                  Log out
                </Button>
              </div>
            </Part>
          </div>
        </div>
      </form>
      {password && <PasswordForm onClose={() => setPassword(false)} />}
    </>
  );
}

function Settings() {
  const { status, data, retry, refresh } = useQuery(getProfile);

  if (status === "ready") return <SettingsForm data={data} refresh={refresh} />;
  return (
    <>
      <PageHead title="Settings" lead="The same information visitors see on the website." />
      {status === "loading" ? <Waiting rows={3} height={180} /> : <Failed what="Your settings" retry={retry} />}
    </>
  );
}

export default Settings;
