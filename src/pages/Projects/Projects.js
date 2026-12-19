import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LuChevronLeft, LuChevronRight, LuEye, LuFolderOpen, LuPencil, LuPlus, LuSearch, LuStar, LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import IconButton from "../../components/IconButton/IconButton";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Search from "../../components/Search/Search";
import Status from "../../components/Status/Status";
import Tabs from "../../components/Tabs/Tabs";
import Thumb from "../../components/Thumb/Thumb";
import { getProjects } from "../../data/projects";
import { day, matches } from "../../data/text";
import useQuery from "../../hooks/useQuery";
import DeleteProject from "./DeleteProject";
import "./Projects.css";

const perPage = 8;

const sorts = {
  website: (a, b) => a.display_order - b.display_order,
  updated: (a, b) => new Date(b.updated_at) - new Date(a.updated_at),
  name: (a, b) => a.title.localeCompare(b.title),
};

function Pages({ page, pages, onPage }) {
  return (
    <nav className="pages" aria-label="Pages">
      <IconButton icon={LuChevronLeft} label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)} />
      {Array.from({ length: pages }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Page ${i + 1}`}
          aria-current={page === i + 1 ? "page" : undefined}
          onClick={() => onPage(i + 1)}
        >
          {i + 1}
        </button>
      ))}
      <IconButton icon={LuChevronRight} label="Next page" disabled={page === pages} onClick={() => onPage(page + 1)} />
    </nav>
  );
}

function Projects() {
  const { status, data, retry, refresh } = useQuery(getProjects);
  const [params, setParams] = useSearchParams();
  const [deleting, setDeleting] = useState(null);

  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const state = params.get("status") || "";
  const sort = sorts[params.get("sort")] ? params.get("sort") : "website";

  const set = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== "page") next.delete("page");
    setParams(next, { replace: true });
  };

  const { projects = [], categories = [] } = data || {};
  const nameOf = (id) => categories.find((item) => item.id === id)?.name;
  const found = projects
    .filter(
      (project) =>
        matches(`${project.title} ${project.slug} ${project.short_description || ""}`, search) &&
        (!category || String(project.category_id) === category) &&
        (!state || project.status === state),
    )
    .sort(sorts[sort]);
  const pages = Math.max(1, Math.ceil(found.length / perPage));
  const page = Math.min(Math.max(Number(params.get("page")) || 1, 1), pages);
  const start = (page - 1) * perPage;
  const shown = found.slice(start, start + perPage);

  return (
    <>
      <PageHead
        title="Projects"
        lead={data && `${projects.length} ${projects.length === 1 ? "project" : "projects"}, in the same order as the website.`}
      >
        <Button icon={LuPlus} to="/projects/new">
          Add project
        </Button>
      </PageHead>

      <div className="project-bar">
        <Search label="Search projects" value={search} onChange={(value) => set("search", value)} />
        {categories.length > 0 && (
          <Tabs
            label="Category"
            value={category}
            onChange={(value) => set("category", value)}
            options={[
              { value: "", name: "All" },
              ...categories.map(({ id, name }) => ({ value: String(id), name: name.replace(/ (Design|Modeling & Art)$/, "") })),
            ]}
          />
        )}
        <div className="project-selects">
          <div className="box select">
            <select aria-label="Status" value={state} onChange={(event) => set("status", event.target.value)}>
              <option value="">Any status</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>
          </div>
          <div className="box select">
            <select aria-label="Order" value={sort} onChange={(event) => set("sort", event.target.value)}>
              <option value="website">Website order</option>
              <option value="updated">Last updated</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
      </div>

      {status === "loading" && <Waiting rows={6} height={76} />}
      {status === "error" && <Failed what="The projects" retry={retry} />}
      {status === "ready" && !projects.length && (
        <Notice icon={LuFolderOpen} title="No projects yet">
          <p>Add your first project and it will be here.</p>
        </Notice>
      )}
      {projects.length > 0 && !found.length && (
        <Notice icon={LuSearch} title="Nothing found">
          <p>No project matches what you chose. Try a shorter word or clear the filters.</p>
          <Button look="second" onClick={() => setParams({}, { replace: true })}>
            Clear filters
          </Button>
        </Notice>
      )}
      {shown.length > 0 && (
        <>
          <table className="projects">
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Category</th>
                <th scope="col">Status</th>
                <th scope="col">Home page</th>
                <th scope="col">Updated</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody key={`${page}${category}${state}${sort}`}>
              {shown.map((project) => (
                <tr key={project.id}>
                  <td className="project-name">
                    <Link to={`/projects/${project.slug}`}>
                      <Thumb src={project.thumbnail_url} />
                      <span>
                        <strong>{project.title}</strong>
                        <small>/{project.slug}</small>
                      </span>
                    </Link>
                  </td>
                  <td className="project-category">{nameOf(project.category_id)}</td>
                  <td className="project-status">
                    <Status look={project.status}>{project.status === "draft" ? "Draft" : "Published"}</Status>
                  </td>
                  <td className="project-star">
                    {project.is_featured && <LuStar role="img" aria-label="On the home page" fill="currentColor" />}
                  </td>
                  <td className="project-date">{day(project.updated_at)}</td>
                  <td className="project-actions">
                    <div>
                      <IconButton icon={LuEye} label={`See ${project.title}`} to={`/projects/${project.slug}`} />
                      <IconButton icon={LuPencil} label={`Edit ${project.title}`} to={`/projects/${project.slug}/edit`} />
                      <IconButton icon={LuTrash2} label={`Delete ${project.title}`} onClick={() => setDeleting(project)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="project-foot">
            <p role="status">
              {start + 1} to {start + shown.length} of {found.length}
            </p>
            {pages > 1 && <Pages page={page} pages={pages} onPage={(next) => set("page", next > 1 ? String(next) : "")} />}
          </div>
        </>
      )}

      {deleting && <DeleteProject project={deleting} onDeleted={refresh} onClose={() => setDeleting(null)} />}
    </>
  );
}

export default Projects;
