import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LuArrowUpRight, LuFolderOpen, LuPencil, LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Status from "../../components/Status/Status";
import Thumb from "../../components/Thumb/Thumb";
import { getProject } from "../../data/projects";
import useQuery from "../../hooks/useQuery";
import DeleteProject from "./DeleteProject";
import "./Projects.css";

const back = { to: "/projects", name: "Projects" };

function ProjectPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { status, data: project, retry } = useQuery(useCallback(() => getProject(slug), [slug]));
  const [deleting, setDeleting] = useState(false);

  if (status !== "ready" || !project) {
    return (
      <>
        <PageHead title="Project" back={back} />
        {status === "loading" && <Waiting rows={1} height={460} />}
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

  const links = [project.live_url, project.github_url, project.external_url].filter(Boolean);
  const facts = [
    ["Status", <Status look={project.status}>{project.status === "draft" ? "Draft" : "Published"}</Status>],
    ["Category", project.category],
    ["Made with", project.tools.map(({ tools }) => tools.name).join(", ")],
    ["For", project.target_audience],
    ["My role", project.role],
    ["Address", `/projects/${project.slug}`],
    [
      "Links",
      links.length > 0 &&
        links.map((link) => (
          <a key={link} href={link} target="_blank" rel="noreferrer">
            {link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
          </a>
        )),
    ],
  ].filter(([, value]) => value);

  return (
    <>
      <PageHead title={project.title} back={back}>
        {project.status === "published" && (
          <Button
            look="quiet"
            icon={LuArrowUpRight}
            href={`https://portfolio.rawdaehab.com/projects/${project.slug}`}
            target="_blank"
            rel="noreferrer"
          >
            View on website
          </Button>
        )}
        <Button look="second" icon={LuTrash2} onClick={() => setDeleting(true)}>
          Delete
        </Button>
        <Button icon={LuPencil} to={`/projects/${project.slug}/edit`}>
          Edit
        </Button>
      </PageHead>

      <div className="detail">
        <Thumb src={project.thumbnail_url} alt={project.title} />
        <div className="detail-text">
          {project.short_description && <p>{project.short_description}</p>}
          <dl>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="detail-images">
        <h2>
          {project.images.length} {project.images.length === 1 ? "image" : "images"}
        </h2>
        <ul>
          {project.images.map((image) => (
            <li key={image.id}>
              <Thumb src={image.image_url} alt={image.alt_text || ""} />
              <p>{image.is_cover ? "Cover" : image.caption}</p>
            </li>
          ))}
        </ul>
      </section>

      {deleting && (
        <DeleteProject
          project={project}
          onDeleted={() => navigate("/projects", { replace: true })}
          onClose={() => setDeleting(false)}
        />
      )}
    </>
  );
}

export default ProjectPage;
