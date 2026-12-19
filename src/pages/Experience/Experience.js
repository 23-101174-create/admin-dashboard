import { useState } from "react";
import { LuIdCard, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Confirm from "../../components/Dialog/Confirm";
import IconButton from "../../components/IconButton/IconButton";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Sortable from "../../components/Sortable/Sortable";
import Status from "../../components/Status/Status";
import { deleteExperience, getExperience, sortExperience } from "../../data/experience";
import useQuery from "../../hooks/useQuery";
import useSave from "../../hooks/useSave";
import ExperienceForm from "./ExperienceForm";
import "./Experience.css";

function When({ start, end }) {
  if (!start && !end) return null;
  const finished = end && new Date(end) < new Date();
  return <Status look={finished ? "done" : ""}>{finished ? "Finished" : "Now"}</Status>;
}

function Experience() {
  const { status, data, retry, refresh, setData } = useQuery(getExperience);
  const { save } = useSave();
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const saved = () => {
    setForm(null);
    refresh();
  };

  const sort = async (next) => {
    setData(next);
    await save(() => sortExperience(next), "New order saved");
    refresh();
  };

  const remove = async () => {
    await deleteExperience(deleting.id);
    refresh();
  };

  return (
    <>
      <PageHead title="Work experience" lead="The order here is the order on the resume.">
        <Button icon={LuPlus} onClick={() => setForm({})} disabled={status !== "ready"}>
          Add experience
        </Button>
      </PageHead>

      {status === "loading" && <Waiting rows={3} height={190} />}
      {status === "error" && <Failed what="Your experience" retry={retry} />}
      {status === "ready" && !data.length && (
        <Notice icon={LuIdCard} title="Nothing here yet">
          <p>Add an internship, a job or a big project.</p>
        </Notice>
      )}
      {data?.length > 0 && (
        <Sortable items={data} name={({ role }) => role} className="records" itemClass="record" onSort={sort}>
          {(record) => (
            <>
              <div className="record-when">
                <h3>{record.period}</h3>
                <When start={record.start_date} end={record.end_date} />
              </div>
              <div className="record-what">
                <h2>{record.role}</h2>
                <p>
                  <strong>{record.organization}</strong>
                  {[record.kind, record.location].filter(Boolean).map((text) => `, ${text}`)}
                </p>
                {record.summary && <p>{record.summary}</p>}
                {record.highlights.length > 0 && (
                  <ul className="record-points">
                    {record.highlights.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {record.skills.length > 0 && (
                  <ul className="chips">
                    {record.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="record-actions">
                <IconButton icon={LuPencil} label={`Edit ${record.role}`} onClick={() => setForm({ record })} />
                <IconButton icon={LuTrash2} label={`Delete ${record.role}`} onClick={() => setDeleting(record)} />
              </div>
            </>
          )}
        </Sortable>
      )}

      {form && <ExperienceForm records={data} record={form.record} onSaved={saved} onClose={() => setForm(null)} />}
      {deleting && (
        <Confirm
          title={`Delete ${deleting.role}?`}
          action="Delete experience"
          done="The experience was deleted"
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        >
          <p>It will be removed from your resume. You can't undo this.</p>
        </Confirm>
      )}
    </>
  );
}

export default Experience;
