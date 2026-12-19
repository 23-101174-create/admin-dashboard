import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Star from "../Star/Star";
import "./Private.css";

function Private() {
  const { status, check } = useAuth();
  const location = useLocation();

  if (status === "in") return <Outlet />;
  if (status === "out") return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <main className="private">
      {status === "checking" ? (
        <p role="status">
          <Star className="private-star" />
          <span className="sr-only">Opening the dashboard</span>
        </p>
      ) : (
        <>
          <p role="alert">The dashboard didn't open. Check your connection and try again.</p>
          <button type="button" onClick={check}>
            Try again
          </button>
        </>
      )}
    </main>
  );
}

export default Private;
