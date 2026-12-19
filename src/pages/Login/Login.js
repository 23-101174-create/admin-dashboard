import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { animate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import Logo from "../../components/Logo/Logo";
import Star from "../../components/Star/Star";
import { LoginError, logIn } from "../../data/auth";
import headlineLayout from "../../data/headline";
import starPath from "../../data/star";
import useAuth from "../../hooks/useAuth";
import useWindowSize from "../../hooks/useWindowSize";
import Field from "./Field";
import Headline from "./Headline";
import Panel from "./Panel";
import "./Login.css";

const gathered = 0.09;
const follow = { stiffness: 70, damping: 18, mass: 0.8 };

function checkForm(email, password) {
  const errors = {};
  if (!email) errors.email = "Write your email.";
  else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "This email is not complete.";
  if (!password) errors.password = "Write your password.";
  return errors;
}

function eyeSize({ stage, shown, focus, errors }) {
  if (stage !== "ready") return 0.1;
  if (focus === "password") return shown ? 1.22 : 0.12;
  if (errors.form) return 0.4;
  return 1;
}

function Login({ onUnlock }) {
  const { status, enter } = useAuth();
  const location = useLocation();
  const still = useReducedMotion();
  const { w, h } = useWindowSize();
  const layout = useMemo(() => headlineLayout(w, h), [w, h]);

  const [stage, setStage] = useState("ready");
  const [errors, setErrors] = useState({});
  const [refused, setRefused] = useState(0);
  const [shown, setShown] = useState(false);
  const [focus, setFocus] = useState(null);
  const leaving = stage === "leaving";
  const busy = useRef(false);
  const form = useRef(null);

  const grow = useMotionValue(still ? 1 : 0);
  const turn = useMotionValue(still ? 0 : -Math.PI / 2);
  const beat = useSpring(1, { stiffness: 420, damping: 14 });
  const px = useSpring(0, follow);
  const py = useSpring(0, follow);
  const lookX = useSpring(0, { stiffness: 160, damping: 20 });
  const lookY = useSpring(0, { stiffness: 160, damping: 20 });
  const lid = useSpring(still ? 1 : 0, { stiffness: 240, damping: 20 });

  const { star: big } = layout;
  const eyeAt = layout.words[2].chars[1].eye;

  const star = useTransform([grow, turn, beat, px, py], ([g, t, b, x, y]) =>
    starPath({
      x: big.x + x * big.rx * 0.035 * g,
      y: big.y + y * big.ry * 0.035 * g,
      rx: big.rx * g * b,
      ry: big.ry * g * b,
      turn: t,
      leanX: x * big.rx * 0.07 * g,
      leanY: y * big.ry * 0.07 * g,
    }),
  );
  const eye = useTransform([lid, lookX, lookY], ([open, x, y]) =>
    starPath({
      x: eyeAt.x + x * eyeAt.rx * 0.2,
      y: eyeAt.y + y * eyeAt.ry * 0.2,
      rx: eyeAt.rx * (open > 1 ? open : Math.min(1, open * 8)),
      ry: eyeAt.ry * Math.max(0, open),
    }),
  );

  useEffect(() => {
    if (still) {
      grow.set(1);
      turn.set(0);
      return undefined;
    }
    const options = leaving
      ? { duration: 0.42, ease: [0.6, 0, 0.5, 1] }
      : { duration: 1.25, delay: 0.15, ease: [0.16, 1, 0.3, 1] };
    const moves = [
      animate(grow, leaving ? gathered : 1, options),
      animate(turn, leaving ? Math.PI / 2 : 0, options),
    ];
    return () => moves.forEach((move) => move.stop());
  }, [leaving, still, grow, turn]);

  useEffect(() => {
    const size = eyeSize({ stage, shown, focus, errors });
    if (still) {
      lid.jump(size);
      return undefined;
    }
    let blink;
    const first = setTimeout(() => lid.set(size), lid.get() === 0 ? 1050 : 0);
    if (size === 1) {
      blink = setInterval(() => {
        lid.set(0.06);
        setTimeout(() => lid.set(size), 130);
      }, 6500);
    }
    return () => {
      clearTimeout(first);
      clearInterval(blink);
    };
  }, [stage, shown, focus, errors, still, lid]);

  if (status === "in") return <Navigate to={location.state?.from || "/"} replace />;

  const followPointer = (e) => {
    if (still || e.pointerType !== "mouse") return;
    px.set((e.clientX / w) * 2 - 1);
    py.set((e.clientY / h) * 2 - 1);
    const dx = e.clientX - eyeAt.x;
    const dy = e.clientY + window.scrollY - eyeAt.y;
    const far = Math.max(Math.hypot(dx, dy), 160);
    lookX.set(dx / far);
    lookY.set(dy / far);
  };

  const rest = () => [px, py, lookX, lookY].forEach((value) => value.set(0));

  const type = (field) => {
    if (errors[field] || errors.form) setErrors({});
    if (still) return;
    beat.jump(1.025);
    beat.set(1);
  };

  const refuse = (next) => {
    setErrors(next);
    setRefused((n) => n + 1);
    const field = next.email ? "email" : "password";
    form.current?.querySelector(`[name="${field}"]`)?.focus();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy.current) return;
    const email = e.currentTarget.elements.email.value.trim();
    const password = e.currentTarget.elements.password.value;
    form.current = e.currentTarget;

    const missing = checkForm(email, password);
    if (Object.keys(missing).length) {
      refuse(missing);
      return;
    }

    busy.current = true;
    setErrors({});
    setStage("checking");
    try {
      const user = await logIn(email, password);
      if (still) {
        enter(user);
        return;
      }
      rest();
      setStage("leaving");
      setTimeout(() => {
        onUnlock({ user, star: { ...big, y: big.y - window.scrollY, from: gathered } });
      }, 430);
    } catch (error) {
      busy.current = false;
      setStage("ready");
      refuse({
        form: error instanceof LoginError ? error.message : "The login didn't go through. Try again.",
      });
    }
  };

  const waiting = stage !== "ready";
  const className = `login ${layout.mode} ${still ? "" : "moving"} ${leaving ? "leaving" : ""}`;

  return (
    <main className={className} onPointerMove={followPointer} onPointerLeave={rest}>
      <h1 className="sr-only">Behind the work. Admin dashboard login</h1>
      <Headline layout={layout} star={star} eye={eye} leaving={leaving} still={still} />

      <div className="login-logo" style={{ left: layout.pad, width: layout.logo }}>
        <Logo />
      </div>
      <p className="login-place" style={{ right: layout.pad }}>
        Admin dashboard
      </p>

      <Panel
        mode={layout.mode}
        top={layout.panel}
        leaving={leaving}
        refused={refused}
        still={still}
        onSubmit={submit}
        aria-busy={waiting}
      >
        <h2>Welcome back.</h2>
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="username"
          spellCheck="false"
          readOnly={waiting}
          error={errors.email}
          onInput={() => type("email")}
          onFocus={() => setFocus("email")}
          onBlur={() => setFocus(null)}
        />
        <Field
          label="Password"
          name="password"
          type={shown ? "text" : "password"}
          placeholder="Your password"
          autoComplete="current-password"
          spellCheck="false"
          autoCapitalize="none"
          readOnly={waiting}
          error={errors.password || errors.form}
          onInput={() => type("password")}
          onFocus={() => setFocus("password")}
          onBlur={() => setFocus(null)}
        >
          <button
            type="button"
            className={`login-show ${shown ? "on" : ""}`}
            aria-label={shown ? "Hide password" : "Show password"}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShown((s) => !s)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              <path className="login-slash" d="M4 3.5l16 17" pathLength="1" />
            </svg>
          </button>
        </Field>
        <button type="submit" className={`login-go ${waiting ? "waiting" : ""}`} aria-disabled={waiting}>
          <Star className="login-burst" />
          <span>{waiting ? "Opening" : "Log in"}</span>
          <Star className="login-spark" />
        </button>
      </Panel>

      <a className="login-back" href="https://portfolio.rawdaehab.com" style={{ left: layout.pad }}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
        Back to portfolio
      </a>
    </main>
  );
}

export default Login;
