import { LuSearch, LuX } from "react-icons/lu";
import "./Search.css";

function Search({ label, value, onChange }) {
  return (
    <div className="search box">
      <LuSearch aria-hidden="true" />
      <input
        type="text"
        role="searchbox"
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear the search">
          <LuX aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default Search;
