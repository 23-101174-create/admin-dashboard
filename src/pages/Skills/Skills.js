import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LuPlus, LuSearch } from "react-icons/lu";
import Button from "../../components/Button/Button";
import Confirm from "../../components/Dialog/Confirm";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Search from "../../components/Search/Search";
import Tabs from "../../components/Tabs/Tabs";
import { deleteSkill, getSkills, sortSkills } from "../../data/skills";
import { deleteTool, getTools, sortTools } from "../../data/tools";
import useQuery from "../../hooks/useQuery";
import useSave from "../../hooks/useSave";
import SkillForm from "./SkillForm";
import SkillList from "./SkillList";
import ToolForm from "./ToolForm";
import ToolList from "./ToolList";
import "./Skills.css";

const getBoth = async () => {
  const [skills, tools] = await Promise.all([getSkills(), getTools()]);
  return { skills, tools };
};

const leads = {
  about: "The skills visitors see on the About page.",
  resume: "The skills on your resume.",
  tools: "The programs you work with, and the projects made with them.",
};

function Skills() {
  const [params, setParams] = useSearchParams();
  const tab = leads[params.get("show")] ? params.get("show") : "about";
  const { status, data, retry, refresh, setData } = useQuery(getBoth);
  const { save } = useSave();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const tools = tab === "tools";
  const kind = tools ? "tool" : "skill";
  const show = (next) => {
    setParams(next === "about" ? {} : { show: next }, { replace: true });
    setSearch("");
  };

  const sort = async (next) => {
    const placed = next.map((item, i) => ({ ...item, place: i }));
    if (tools) setData({ ...data, tools: placed });
    else setData({ ...data, skills: [...data.skills.filter((skill) => skill.page !== tab), ...placed] });
    await save(() => (tools ? sortTools(next) : sortSkills(next)), "New order saved");
    refresh();
  };

  const saved = (page) => {
    setForm(null);
    if (page && page !== tab) show(page);
    refresh();
  };

  const remove = async () => {
    await (tools ? deleteTool(deleting) : deleteSkill(deleting.id));
    refresh();
  };

  const list = {
    search,
    onSort: sort,
    onEdit: (item) => setForm({ item }),
    onDelete: setDeleting,
    empty: (
      <Notice icon={LuSearch} title="Nothing found">
        <p>
          No {kind} matches "{search}".
        </p>
        <Button look="second" onClick={() => setSearch("")}>
          Clear search
        </Button>
      </Notice>
    ),
  };

  return (
    <>
      <PageHead title="Skills & Tools" lead={leads[tab]}>
        <Button icon={LuPlus} onClick={() => setForm({})} disabled={status !== "ready"}>
          Add {kind}
        </Button>
      </PageHead>

      <div className="skill-bar">
        <Tabs
          label="What to show"
          value={tab}
          onChange={show}
          options={[
            { value: "about", name: "About page" },
            { value: "resume", name: "Resume" },
            { value: "tools", name: "Tools" },
          ]}
        />
        <Search label={`Search ${kind}s`} value={search} onChange={setSearch} />
      </div>

      {status === "loading" && <Waiting rows={3} height={120} />}
      {status === "error" && <Failed what="The skills" retry={retry} />}
      {status === "ready" &&
        (tools ? (
          <ToolList tools={data.tools} {...list} />
        ) : (
          <SkillList key={tab} skills={data.skills.filter((skill) => skill.page === tab)} {...list} />
        ))}

      {form && tools && <ToolForm tools={data.tools} tool={form.item} onSaved={saved} onClose={() => setForm(null)} />}
      {form && !tools && (
        <SkillForm skills={data.skills} skill={form.item} page={tab} onSaved={saved} onClose={() => setForm(null)} />
      )}
      {deleting && (
        <Confirm
          title={`Delete ${deleting.name}?`}
          action={`Delete ${kind}`}
          done={`${deleting.name} was deleted`}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        >
          <p>
            {deleting.used
              ? `It will also be taken off ${deleting.used} ${deleting.used === 1 ? "project" : "projects"}. You can't undo this.`
              : "It will be removed from the website. You can't undo this."}
          </p>
        </Confirm>
      )}
    </>
  );
}

export default Skills;
