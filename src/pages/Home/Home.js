import Logo from "../../components/Logo/Logo";
import useAuth from "../../hooks/useAuth";
import useQuery from "../../hooks/useQuery";
import { countProjects } from "../../data/projects";
import "./Home.css";

function Home() {
  const { leave } = useAuth();
  const { status, data, retry } = useQuery(countProjects);

  return (
    <main className="home">
      <Logo className="home-logo" />
      <h1>Admin Dashboard</h1>
      <p role="status">
        {status === "loading" && "Connecting to the database"}
        {status === "ready" && `Connected. ${data} projects in the portfolio.`}
        {status === "error" && "The database didn't answer. Check your connection and try again."}
      </p>
      {status === "error" && (
        <button type="button" onClick={retry}>
          Try again
        </button>
      )}
      <button type="button" onClick={leave}>
        Log out
      </button>
    </main>
  );
}

export default Home;
