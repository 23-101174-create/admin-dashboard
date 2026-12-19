import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { LuMenu, LuX } from "react-icons/lu";
import { getAdminName } from "../../data/auth";
import { countUnread } from "../../data/messages";
import logo from "../../data/logo";
import useAuth from "../../hooks/useAuth";
import useQuery from "../../hooks/useQuery";
import Logo from "../Logo/Logo";
import Nav from "./Nav";
import "./Shell.css";

function Shell() {
  const { leave } = useAuth();
  const { pathname } = useLocation();
  const unread = useQuery(countUnread);
  const admin = useQuery(getAdminName);
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const main = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    const dialog = menu.current;
    if (open) dialog.showModal();
    else dialog.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const nav = { unread: unread.data, onLeave: leave };

  return (
    <div className="shell">
      <a className="shell-skip" href="#main">
        Skip to the page
      </a>

      <aside className="side">
        <Link className="side-logo" to="/" aria-label="Overview">
          <Logo />
          <svg className="side-letter" viewBox="0 84 312 328" aria-hidden="true">
            <path d={logo.parts[0]} fillRule="evenodd" />
          </svg>
        </Link>
        <Nav id="side" {...nav}>
          <p className="side-who">
            <strong>{admin.data}</strong>
            <span>Administrator</span>
          </p>
        </Nav>
      </aside>

      <header className="top">
        <Link to="/" aria-label="Overview">
          <Logo />
        </Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open the menu" aria-expanded={open}>
          <LuMenu aria-hidden="true" />
        </button>
      </header>

      <dialog className="menu" ref={menu} aria-label="Menu" onClose={() => setOpen(false)}>
        <div className="top">
          <Logo />
          <button type="button" onClick={() => setOpen(false)} aria-label="Close the menu">
            <LuX aria-hidden="true" />
          </button>
        </div>
        <div className="menu-body">
          <Nav id="menu" {...nav} onPick={() => setOpen(false)} />
        </div>
      </dialog>

      <main className="main" id="main" ref={main} tabIndex={-1}>
        <Outlet context={{ refreshUnread: unread.refresh }} />
      </main>
    </div>
  );
}

export default Shell;
