// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Utils
import { isFailed } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

const TABS = { console: "Console", network: "Network" };
const LEVELS = { all: "All levels", warn: "Warnings", error: "Errors" };

const FilterBar = () => {
  const tab = useInspectorStore((state) => state.tab);
  const filter = useInspectorStore((state) => state.filter);
  const level = useInspectorStore((state) => state.level);
  const failedOnly = useInspectorStore((state) => state.failedOnly);
  const errors = {
    console: useInspectorStore((state) => (state.logs[currentKey(state)] || []).filter((log) => log.level === "error").length),
    network: useInspectorStore((state) => (state.requests[currentKey(state)] || []).filter(isFailed).length),
  };
  const setTab = useInspectorStore((state) => state.setTab);
  const setFilter = useInspectorStore((state) => state.setFilter);
  const setLevel = useInspectorStore((state) => state.setLevel);
  const toggleFailedOnly = useInspectorStore((state) => state.toggleFailedOnly);

  return (
    <div className={Styles.filters}>
      {Object.entries(TABS).map(([id, title]) => (
        <button key={id} className={Styles.button} aria-pressed={tab === id} onClick={() => setTab(id)}>
          {title}
          {errors[id] > 0 && (
            <span className={Styles.count} aria-label={`${errors[id]} failed`}>
              {errors[id]}
            </span>
          )}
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
      {tab === "network" && (
        <button className={Styles.button} aria-pressed={failedOnly} title="Show only failed requests" onClick={toggleFailedOnly}>
          Failed
        </button>
      )}
    </div>
  );
};

export default FilterBar;
