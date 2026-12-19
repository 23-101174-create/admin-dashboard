import Button from "../../components/Button/Button";
import PageHead from "../../components/PageHead/PageHead";

function Soon({ title }) {
  return (
    <>
      <PageHead title={title} lead="This page is not ready yet." />
      <div>
        <Button to="/" look="second">
          Back to Overview
        </Button>
      </div>
    </>
  );
}

export default Soon;
