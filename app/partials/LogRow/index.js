import { memo } from "react";

// Components
import ObjectTree from "@/components/ObjectTree";

// Utils
import { cx, formatTime } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

const LogRow = ({ log }) => {
  if (log.level === "divider") return <div className={Styles.divider}>{`${log.text} ${formatTime(log.time)}`}</div>;

  return (
    <div className={cx(Styles.row, Styles[log.level])}>
      <time className={Styles.time}>{formatTime(log.time)}</time>
      <div className={Styles.args}>
        {log.args.map((arg, i) => (
          <ObjectTree key={i} value={arg} />
        ))}
      </div>
    </div>
  );
};

export default memo(LogRow);
