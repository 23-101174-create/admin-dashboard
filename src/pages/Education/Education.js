import { useState } from "react";
import { LuGraduationCap, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Confirm from "../../components/Dialog/Confirm";
import IconButton from "../../components/IconButton/IconButton";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Roll from "../../components/Roll/Roll";
import Status from "../../components/Status/Status";
import { deleteEducation, getEducation } from "../../data/education";
import useQuery from "../../hooks/useQuery";
import CourseProjects from "./CourseProjects";
import EducationForm from "./EducationForm";
import "./Education.css";

function Education() {
  const { status, data, retry, refresh } = useQuery(getEducation);
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const saved = () => {
    setForm(null);
    refresh();
  };

  const remove = async () => {
    await deleteEducation(deleting.id);
    refresh();
  };

  return (
    <>
      <PageHead title="Education" lead="Shown on the resume page.">
        <Button icon={LuPlus} onClick={() => setForm({})} disabled={status !== "ready"}>
          Add education
        </Button>
      </PageHead>

      {status === "loading" && <Waiting rows={2} height={220} />}
      {status === "error" && <Failed what="Your education" retry={retry} />}
      {status === "ready" && !data.length && (
        <Notice icon={LuGraduationCap} title="Nothing here yet">
          <p>Add where you study or studied.</p>
        </Notice>
      )}
      {data?.map((record) => {
        const year = record.expected_graduation;
        const studying = year >= new Date().getFullYear();
        return (
          <div className="education" key={record.id}>
            <section className="edu">
              {year && (
                <div className="edu-year">
                  <p>{studying ? "Graduates in" : "Graduated in"}</p>
                  <Roll value={year} delay={0.1} />
                </div>
              )}
              <div className="edu-text">
                <h2>{record.institution}</h2>
                <h3>{[record.major, record.faculty].filter(Boolean).join(", ")}</h3>
                {record.summary && <p>{record.summary}</p>}
                {record.skills.length > 0 && (
                  <ul className="chips">
                    {record.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                )}
                {record.status && <Status look={studying ? "" : "done"}>{record.status}</Status>}
              </div>
              <div className="edu-actions">
                <IconButton icon={LuPencil} label={`Edit ${record.institution}`} onClick={() => setForm({ record })} />
                <IconButton icon={LuTrash2} label={`Delete ${record.institution}`} onClick={() => setDeleting(record)} />
              </div>
            </section>
            <CourseProjects record={record} onChange={refresh} />
          </div>
        );
      })}

      {form && <EducationForm records={data} record={form.record} onSaved={saved} onClose={() => setForm(null)} />}
      {deleting && (
        <Confirm
          title={`Delete ${deleting.institution}?`}
          action="Delete education"
          done="The education was deleted"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        >
          <p>Its course projects will be removed from the resume too. You can't undo this.</p>
        </Confirm>
      )}
    </>
  );
}

export default Education;
