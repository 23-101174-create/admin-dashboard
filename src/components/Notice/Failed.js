import { LuCircleAlert, LuRefreshCw } from "react-icons/lu";
import Button from "../Button/Button";
import Notice from "./Notice";

function Failed({ what = "The data", retry }) {
  return (
    <Notice icon={LuCircleAlert} title={`${what} didn't load`} alert>
      <p>Your content is safe. Check your connection and try again.</p>
      <Button icon={LuRefreshCw} onClick={retry}>
        Try again
      </Button>
    </Notice>
  );
}

export default Failed;
