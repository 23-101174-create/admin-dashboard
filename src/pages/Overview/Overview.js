import { Link } from "react-router-dom";
import { LuChevronRight, LuPencil, LuPlus } from "react-icons/lu";
import Button from "../../components/Button/Button";
import PageHead from "../../components/PageHead/PageHead";
import Roll from "../../components/Roll/Roll";
import Thumb from "../../components/Thumb/Thumb";
import getOverview from "../../data/overview";
import useQuery from "../../hooks/useQuery";
import ByCategory from "./ByCategory";
import "./Overview.css";

const day = (date, year) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: year ? "numeric" : undefined });

const newMessages = (count) => {
  if (!count) return "No new messages";
  return count === 1 ? "1 new message" : `${count} new messages`;
};

function Loading() {
  return (
    <div className="over-wait" role="status">
      <span className="sr-only">Loading your website</span>
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

function Content({ data }) {
  const { projects, featured, categories, totals, recent, unread } = data;

  return (
    <>
      <div className="over-top">
        <section className="over-total" aria-labelledby="total">
          <h2 id="total">Projects</h2>
          <p className="over-number">
            <Roll value={projects} delay={0.15} />
          </p>
          <p>{featured} of them featured</p>
        </section>
        <ByCategory categories={categories} />
      </div>

      <ul className="over-figures">
        {totals.map(({ name, count, path }, i) => (
          <li key={name}>
            <Link to={path}>
              <strong>
                <Roll value={count} delay={0.35 + i * 0.08} />
              </strong>
              {name}
            </Link>
          </li>
        ))}
      </ul>

      <div className="over-low">
        <section className="over-recent" aria-labelledby="recent">
          <div className="over-title">
            <h2 id="recent">Recently updated</h2>
            <Link className="over-more" to="/projects">
              All projects <LuChevronRight aria-hidden="true" />
            </Link>
          </div>
          <ul>
            {recent.map(({ id, title, slug, category, thumbnail_url, updated_at }) => (
              <li key={id}>
                <Thumb src={thumbnail_url} />
                <div>
                  <h3>{title}</h3>
                  <p>{category}</p>
                </div>
                <time dateTime={updated_at}>{day(updated_at, true)}</time>
                <Link className="over-edit" to={`/projects/${slug}`} aria-label={`Edit ${title}`}>
                  <LuPencil aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="over-inbox" aria-labelledby="inbox">
          <div className="over-title">
            <h2 id="inbox">{newMessages(unread.count)}</h2>
            <Link className="over-more" to="/messages">
              All messages <LuChevronRight aria-hidden="true" />
            </Link>
          </div>
          <ul>
            {unread.messages.map(({ id, name, subject, project_type, created_at }) => (
              <li key={id}>
                <Link to="/messages">
                  <h3>{name}</h3>
                  <time dateTime={created_at}>{day(created_at)}</time>
                  <p>{subject || project_type || "No subject"}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Overview() {
  const { status, data, retry } = useQuery(getOverview);

  return (
    <>
      <PageHead title="Overview" lead="What is on your website right now.">
        <Button to="/categories/new" look="second" icon={LuPlus}>
          Add category
        </Button>
        <Button to="/projects/new" icon={LuPlus}>
          Add project
        </Button>
      </PageHead>
      {status === "loading" && <Loading />}
      {status === "ready" && <Content data={data} />}
      {status === "error" && (
        <div className="over-error" role="alert">
          <h2>The data didn't load</h2>
          <p>Check your connection and try again.</p>
          <Button onClick={retry}>Try again</Button>
        </div>
      )}
    </>
  );
}

export default Overview;
