import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LuPencil, LuPlus, LuSearch, LuShapes, LuTrash2 } from "react-icons/lu";
import Button from "../../components/Button/Button";
import IconButton from "../../components/IconButton/IconButton";
import Failed from "../../components/Notice/Failed";
import Notice from "../../components/Notice/Notice";
import Waiting from "../../components/Notice/Waiting";
import PageHead from "../../components/PageHead/PageHead";
import Search from "../../components/Search/Search";
import Sortable from "../../components/Sortable/Sortable";
import Thumb from "../../components/Thumb/Thumb";
import { getCategories, sortCategories } from "../../data/categories";
import { matches } from "../../data/text";
import useQuery from "../../hooks/useQuery";
import useSave from "../../hooks/useSave";
import CategoryForm from "./CategoryForm";
import DeleteCategory from "./DeleteCategory";
import "./Categories.css";

const looks = ["milkshake", "smoothie", "sorbet", "dark"];

function Categories() {
  const navigate = useNavigate();
  const adding = useLocation().pathname === "/categories/new";
  const { status, data, retry, refresh, setData } = useQuery(getCategories);
  const { save } = useSave();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const categories = data || [];
  const found = categories.filter(({ name, description }) => matches(`${name} ${description || ""}`, search));
  const count = `${categories.length} ${categories.length === 1 ? "category" : "categories"}`;

  const close = () => {
    setEditing(null);
    setDeleting(null);
    if (adding) navigate("/categories", { replace: true });
  };

  const saved = () => {
    close();
    refresh();
  };

  const sort = async (next) => {
    setData(next);
    await save(() => sortCategories(next), "New order saved");
    refresh();
  };

  return (
    <>
      <PageHead title="Categories" lead={data && `${count}. Drag them to change the order.`}>
        <Button icon={LuPlus} onClick={() => navigate("/categories/new")} disabled={status !== "ready"}>
          Add category
        </Button>
      </PageHead>

      {status === "loading" && <Waiting rows={4} height={136} />}
      {status === "error" && <Failed what="The categories" retry={retry} />}
      {status === "ready" && !categories.length && (
        <Notice icon={LuShapes} title="No categories yet">
          <p>Add the first one, then you can put projects in it.</p>
        </Notice>
      )}
      {categories.length > 0 && (
        <>
          <Search label="Search categories" value={search} onChange={setSearch} />
          {!found.length && (
            <Notice icon={LuSearch} title="Nothing found">
              <p>No category matches "{search}".</p>
              <Button look="second" onClick={() => setSearch("")}>
                Clear search
              </Button>
            </Notice>
          )}
          <Sortable
            items={search ? found : categories}
            name={(category) => category.name}
            className="bands"
            itemClass={(category) => `band ${looks[categories.findIndex(({ id }) => id === category.id) % 4]}`}
            locked={!!search}
            onSort={sort}
          >
            {(category) => (
              <>
                <div className="band-text">
                  <h2>{category.name}</h2>
                  {category.description && <p>{category.description}</p>}
                </div>
                <div className="band-shots">
                  {category.projects.slice(0, 3).map(({ id, thumbnail_url }) => (
                    <Thumb key={id} src={thumbnail_url} />
                  ))}
                </div>
                <p className="band-count">
                  <strong>{category.projects.length}</strong>
                  {category.projects.length === 1 ? "project" : "projects"}
                </p>
                <div className="band-actions">
                  <IconButton icon={LuPencil} label={`Edit ${category.name}`} onClick={() => setEditing(category)} />
                  <IconButton icon={LuTrash2} label={`Delete ${category.name}`} onClick={() => setDeleting(category)} />
                </div>
              </>
            )}
          </Sortable>
        </>
      )}

      {status === "ready" && (adding || editing) && (
        <CategoryForm categories={categories} category={editing} onSaved={saved} onClose={close} />
      )}
      {deleting && <DeleteCategory categories={categories} category={deleting} onDeleted={refresh} onClose={close} />}
    </>
  );
}

export default Categories;
