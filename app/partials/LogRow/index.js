import { memo } from "react";

// Partials
import Stack from "./Stack";

// Components
import CopyButton from "@/components/CopyButton";
import ObjectTree from "@/components/ObjectTree";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Utils
import { invoke } from "@/utils/bridge";
import { isExpandable, previewText, valueText } from "@/utils/remote";
import { cx, formatTime } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

// objects are copied whole; one the app has let go of is copied as the row shows it
const argText = (arg) => {
  if (!isExpandable(arg)) return valueText(arg);
  return invoke("json", { key: currentKey(useInspectorStore.getState()), objectId: arg.objectId }).catch(() => previewText(arg));
};

const logText = async ({ args }) => (await Promise.all(args.map(argText))).join(" ");

const LogRow = ({ log }) => {
  if (log.level === "divider") return <div className={Styles.divider}>{`${log.text} ${formatTime(log.time)}`}</div>;

  return (
    <div className={cx(Styles.row, Styles[log.level])}>
      <time className={Styles.time}>{formatTime(log.time)}</time>
      <div className={Styles.args}>
        {log.args.map((arg, i) => (
          <ObjectTree key={i} value={arg} />
        ))}
        {log.level === "error" && log.frames.length > 0 && <Stack frames={log.frames} />}
      </div>
      <CopyButton className={Styles.copy} label="Copy" getText={() => logText(log)} />
    </div>
  );
};

export default memo(LogRow);
