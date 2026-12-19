import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import { LuArrowUpRight, LuLogOut } from "react-icons/lu";
import pages from "../../data/pages";

function Nav({ id, unread, onLeave, onPick, children }) {
  return (
    <>
      <nav aria-label="Dashboard">
        <ul className="nav">
          {pages.map(({ path, name, icon: Icon }) => (
            <li key={path}>
              <NavLink to={path} end={path === "/"} className="nav-item" title={name} onClick={onPick}>
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        className="nav-on"
                        layoutId={`nav-${id}`}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <Icon aria-hidden="true" />
                    <span className="nav-name">{name}</span>
                    {path === "/messages" && unread > 0 && (
                      <b>
                        {unread}
                        <span className="sr-only"> unread</span>
                      </b>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="nav-foot">
        <a className="nav-item" href="https://portfolio.rawdaehab.com" target="_blank" rel="noreferrer" title="View portfolio">
          <LuArrowUpRight aria-hidden="true" />
          <span className="nav-name">View portfolio</span>
        </a>
        <button type="button" className="nav-item" onClick={onLeave} title="Log out">
          <LuLogOut aria-hidden="true" />
          <span className="nav-name">Log out</span>
        </button>
        {children}
      </div>
    </>
  );
}

export default Nav;
