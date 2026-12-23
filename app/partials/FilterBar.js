// Store
import useInspectorStore from "@/store/useInspectorStore";

// Styles
import Styles from "../styles.module.scss";

const TABS = { console: "Console", network: "Network" };
const LEVELS = { all: "All levels", warn: "Warnings", error: "Errors" };

const FilterBar = () => {
  const tab = useInspectorStore((state) => state.tab);
  const filter = useInspectorStore((state) => state.filter);
  const level = useInspectorStore((state) => state.level);
  const setTab = useInspectorStore((state) => state.setTab);
  const setFilter = useInspectorStore((state) => state.setFilter);
  const setLevel = useInspectorStore((state) => state.setLevel);

  return (
    <div className={Styles.filters}>
      {Object.entries(TABS).map(([id, title]) => (
        <button key={id} className={Styles.button} aria-pressed={tab === id} onClick={() => setTab(id)}>
          {title}
        </button>
      ))}
      <input className={Styles.search} type="search" placeholder="Filter" aria-label="Filter" value={filter} onChange={(e) => setFilter(e.target.value)} />
      {tab === "console" && (
        <select className={Styles.level} aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value)}>
          {Object.entries(LEVELS).map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};

export default FilterBar;
