import Confirm from "../../components/Dialog/Confirm";
import Thumb from "../../components/Thumb/Thumb";
import { deleteProject } from "../../data/projects";

function DeleteProject({ project, onDeleted, onClose }) {
  const remove = async () => {
    await deleteProject(project.id);
    onDeleted();
  };

  return (
    <Confirm
      title={`Delete ${project.title}?`}
      action="Delete project"
      done={`${project.title} was deleted`}
      onConfirm={remove}
      onClose={onClose}
    >
      <div className="project-delete">
        <Thumb src={project.thumbnail_url} />
        <p>The project and its images will be removed from the website. You can't undo this.</p>
      </div>
    </Confirm>
  );
}

export default DeleteProject;
