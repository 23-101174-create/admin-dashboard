import { useState } from "react";
import { LuArrowUpRight, LuCircleAlert, LuUpload } from "react-icons/lu";
import Button from "../../components/Button/Button";
import { saveCv } from "../../data/profile";
import { checkFile } from "../../data/storage";
import useSave from "../../hooks/useSave";

function Cv({ url, onSaved }) {
  const { busy, save } = useSave();
  const [progress, setProgress] = useState(0);
  const [wrong, setWrong] = useState("");

  const choose = async (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    const problem = checkFile(file, ["application/pdf"], "a PDF");
    setWrong(problem);
    if (problem) return;
    setProgress(0);
    if (await save(() => saveCv(file, url, setProgress), "The new CV is saved")) onSaved();
  };

  return (
    <div className="set-line">
      <div>
        <h3>CV file</h3>
        <p>{busy ? `Uploading ${progress}%` : "The PDF people can open and download, up to 5 MB"}</p>
        {wrong && (
          <p className="field-error" role="alert">
            <LuCircleAlert aria-hidden="true" />
            {wrong}
          </p>
        )}
      </div>
      <div className="set-buttons">
        {url && (
          <Button look="quiet" icon={LuArrowUpRight} href={url} target="_blank" rel="noreferrer">
            Open
          </Button>
        )}
        <label className={`button quiet set-file ${busy ? "busy" : ""}`}>
          <LuUpload aria-hidden="true" />
          {url ? "Replace" : "Upload"}
          <input type="file" className="sr-only" accept="application/pdf" onChange={choose} disabled={busy} />
        </label>
      </div>
    </div>
  );
}

export default Cv;
