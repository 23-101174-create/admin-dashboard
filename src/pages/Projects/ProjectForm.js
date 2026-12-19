import { useCallback, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LuCheck, LuFolderOpen } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Field from "../../components/Field/Field";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import Part from "../../components/Part/Part";
import PageHead from "../../components/PageHead/PageHead";
import Thumb from "../../components/Thumb/Thumb";
import { getFormData, saveProject } from "../../data/projects";
import { day, isLink, makeSlug } from "../../data/text";
import useForm from "../../hooks/useForm";
import useImages from "../../hooks/useImages";
import useLeaveWarning from "../../hooks/useLeaveWarning";
import useQuery from "../../hooks/useQuery";
import useSave from "../../hooks/useSave";
import DeleteProject from "./DeleteProject";
import Images from "./Images";
import "./Projects.css";

const longest = 180;
const back = { to: "/projects", name: "Projects" };
const linkError = (link) => link?.trim() && !isLink(link.trim()) && "Write the whole link, starting with https://";

const blank = {
  title: "",
  slug: "",
  category_id: "",
  short_description: "",
  role: "",
  target_audience: "",
  live_url: "",
  github_url: "",
  external_url: "",
  status: "draft",
  is_featured: false,
};

function Form({ data }) {
  const { project, categories, tools, projects } = data;
  const navigate = useNavigate();
  const element = useRef(null);
  const { busy, save } = useSave();
  const [ownSlug, setOwnSlug] = useState(!!project);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imageError, setImageError] = useState("");
  const album = useImages(project?.images || []);

  const start = project
    ? {
        ...Object.fromEntries(Object.keys(blank).map((name) => [name, project[name] ?? ""])),
        id: project.id,
        tools: project.tools.map(({ tool_id }) => tool_id),
        place: projects.findIndex(({ id }) => id === project.id) + 1,
      }
    : { ...blank, tools: [], place: projects.length + 1 };

  const form = useForm(start, (values) => {
    const address = makeSlug(values.slug);
    return {
      title: !values.title.trim() && "Write a title for the project.",
      slug:
        (!address && "Write an address with English letters or numbers.") ||
        (address === "new" && "Choose another address.") ||
        (projects.some((other) => other.slug === address && other.id !== project?.id) && "Another project has this address."),
      category_id: !values.category_id && "Choose a category.",
      live_url: linkError(values.live_url),
      github_url: linkError(values.github_url),
      external_url: linkError(values.external_url),
      place: !(Number(values.place) >= 1) && "Write a number from 1.",
    };
  });
  const { values } = form;
  const changed = !saved && (form.changed || album.changed);
  useLeaveWarning(changed);

  const submit = async (status) => {
    const ready = form.check(element.current);
    const problem =
      (album.failed && "Try the image again or remove it.") ||
      (status === "published" && !album.images.length && "Add at least one image before you publish.") ||
      "";
    setImageError(problem);
    if (!ready || problem) return;

    const row = { ...values, status, slug: makeSlug(values.slug) };
    const done = project ? "Changes saved" : status === "draft" ? "The draft is saved" : `${row.title.trim()} was published`;
    const action = async () => {
      await saveProject(projects, row, album.images, values.tools);
      await album.keep();
    };
    if (await save(action, done)) {
      setSaved(true);
      navigate("/projects");
    }
  };

  const rename = (event) => {
    form.set("title", event.target.value);
    if (!ownSlug) form.set("slug", makeSlug(event.target.value));
  };

  const pickTool = (id) =>
    form.set("tools", values.tools.includes(id) ? values.tools.filter((tool) => tool !== id) : [...values.tools, id]);

  const cover = album.images.find((image) => image.is_cover);
  const stopped = busy || album.uploading;
  let lead = "Save it as a draft until it's ready.";
  if (project) lead = changed ? "You have changes that are not saved." : `Last updated ${day(project.updated_at)}`;
  if (album.uploading) lead = "Uploading your images.";

  return (
    <>
      <PageHead title={project ? project.title : "Add project"} lead={lead} back={back}>
        {project ? (
          <>
            <Button look="quiet" onClick={() => setDeleting(true)} disabled={busy}>
              Delete
            </Button>
            <Button onClick={() => submit(values.status)} busy={busy} disabled={stopped || !changed}>
              {busy ? "Saving" : "Save changes"}
            </Button>
          </>
        ) : (
          <>
            <Button look="quiet" onClick={() => submit("draft")} disabled={stopped}>
              Save draft
            </Button>
            <Button onClick={() => submit("published")} busy={busy} disabled={stopped}>
              {busy ? "Saving" : "Publish"}
            </Button>
          </>
        )}
      </PageHead>

      <form className="project-form" ref={element} onSubmit={(event) => event.preventDefault()} noValidate>
        <div className="project-parts">
          <Part title="Basics">
            <Field
              label="Title"
              placeholder="What is the project called?"
              maxLength={100}
              {...form.field("title")}
              onChange={rename}
            />
            <div className="two">
              <Field
                label="Address"
                prefix="/projects/"
                placeholder="made-from-the-title"
                maxLength={100}
                {...form.field("slug")}
                onChange={(event) => {
                  setOwnSlug(true);
                  form.set("slug", event.target.value);
                }}
              />
              <Field as="select" label="Category" {...form.field("category_id")}>
                <option value="" disabled>
                  Choose a category
                </option>
                {categories.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Field>
            </div>
            <Field
              as="textarea"
              label="Short description"
              optional
              placeholder="One or two sentences for the project card"
              hint={`${values.short_description.length} of ${longest} letters`}
              maxLength={longest}
              {...form.field("short_description")}
            />
          </Part>
          <Part title="Images">
            <Images album={album} error={imageError} />
          </Part>
          <Part title="Story">
            <Field
              as="textarea"
              label="My role"
              optional
              placeholder="What did you do?"
              maxLength={600}
              {...form.field("role")}
            />
            <Field
              label="Who it is for"
              optional
              placeholder="The people who will use it"
              maxLength={300}
              {...form.field("target_audience")}
            />
          </Part>
          <Part title="Tools">
            <div className="tool-chips" role="group" aria-label="Tools">
              {tools.map(({ id, name }) => (
                <button key={id} type="button" aria-pressed={values.tools.includes(id)} onClick={() => pickTool(id)}>
                  {values.tools.includes(id) && <LuCheck aria-hidden="true" />}
                  {name}
                </button>
              ))}
            </div>
          </Part>
          <Part title="Links">
            <div className="two">
              <Field label="Live site" optional type="url" placeholder="https://" maxLength={300} {...form.field("live_url")} />
              <Field label="GitHub" optional type="url" placeholder="https://" maxLength={300} {...form.field("github_url")} />
              <Field
                label="Another link"
                optional
                type="url"
                placeholder="https://"
                maxLength={300}
                {...form.field("external_url")}
              />
            </div>
          </Part>
        </div>

        <aside className="project-side">
          <h2>Publish</h2>
          {project && (
            <Field as="select" label="Status" {...form.field("status")}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </Field>
          )}
          <label className="switch">
            Show on the home page
            <input
              type="checkbox"
              role="switch"
              checked={values.is_featured}
              onChange={(event) => form.set("is_featured", event.target.checked)}
            />
            <i aria-hidden="true" />
          </label>
          <Field label="Place in the list" type="number" min="1" {...form.field("place")} />
          {cover && (
            <div className="project-card">
              <p className="field-label">How the card looks</p>
              <Thumb src={cover.preview || cover.image_url} />
              <h3>{values.title || "No title yet"}</h3>
            </div>
          )}
        </aside>
      </form>

      {deleting && (
        <DeleteProject
          project={project}
          onDeleted={() => {
            setSaved(true);
            navigate("/projects", { replace: true });
          }}
          onClose={() => setDeleting(false)}
        />
      )}
    </>
  );
}

function ProjectForm() {
  const { slug } = useParams();
  const { status, data, retry } = useQuery(useCallback(() => getFormData(slug), [slug]));

  if (status === "ready" && (data.project || !slug)) return <Form data={data} />;
  return (
    <>
      <PageHead title={slug ? "Edit project" : "Add project"} back={back} />
      {status === "loading" && <Waiting rows={2} height={260} />}
      {status === "error" && <Failed what="The project" retry={retry} />}
      {status === "ready" && (
        <Notice icon={LuFolderOpen} title="No project here">
          <p>It was deleted or its address changed.</p>
          <Button to="/projects">See all projects</Button>
        </Notice>
      )}
    </>
  );
}

export default ProjectForm;
