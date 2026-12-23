import { useMemo } from "react";

// Partials
import LogRow from "./LogRow";

// Hooks
import useStickToBottom from "@/hooks/useStickToBottom";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Styles
import Styles from "../styles.module.scss";

const ConsoleList = () => {
  const logs = useInspectorStore((state) => state.logs[currentKey(state)]);
  const filter = useInspectorStore((state) => state.filter);
  const level = useInspectorStore((state) => state.level);

  const rows = useMemo(() => {
    const query = filter.toLowerCase();
    return (logs || []).filter((log) => (level === "all" || log.level === level) && log.text.toLowerCase().includes(query));
  }, [logs, filter, level]);
  const scroll = useStickToBottom(rows);

  return (
    <div className={Styles.list} {...scroll}>
      {!rows.length && <p className={Styles.empty}>{logs?.length ? "No logs match the filter." : "No logs yet."}</p>}
      {rows.map((log) => (
        <LogRow key={log.id} log={log} />
      ))}
    </div>
  );
};

export default ConsoleList;
