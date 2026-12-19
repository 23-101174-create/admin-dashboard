import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import Thumb from "../../components/Thumb/Thumb";

function ByCategory({ categories }) {
  const still = useReducedMotion();
  const [picked, setPicked] = useState(null);
  const drafts = categories.some(({ projects }) => projects.some(({ status }) => status === "draft"));
  let order = 0;

  return (
    <section className="over-chart" aria-labelledby="by-category">
      <div className="over-title">
        <h2 id="by-category">By category</h2>
        <p className={`over-picked ${picked ? "on" : ""}`} aria-hidden="true">
          {picked || (drafts ? "Dashed ones are drafts" : "Point at a project to see its name")}
        </p>
      </div>
      {categories.map(({ id, name, projects }) => (
        <div className="over-row" key={id}>
          <h3>{name}</h3>
          <ul>
            {projects.map(({ id: key, title, slug, status, thumbnail_url }) => {
              const delay = 0.2 + order * 0.025;
              order += 1;
              return (
                <motion.li
                  key={key}
                  initial={still ? false : { scale: 0, rotate: -14 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22, delay }}
                >
                  <Link
                    className={status}
                    to={`/projects/${slug}`}
                    aria-label={status === "draft" ? `${title}, draft` : title}
                    onMouseEnter={() => setPicked(title)}
                    onMouseLeave={() => setPicked(null)}
                    onFocus={() => setPicked(title)}
                    onBlur={() => setPicked(null)}
                  >
                    <Thumb src={thumbnail_url} />
                  </Link>
                </motion.li>
              );
            })}
          </ul>
          <strong>{projects.length}</strong>
        </div>
      ))}
    </section>
  );
}

export default ByCategory;
