import { memo, useEffect, useRef } from "react";

// Components
import CopyButton from "@/components/CopyButton";

// Utils
import { cx, formatDuration, requestText, splitUrl } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

const RequestRow = ({ request, open, onOpen }) => {
  const { host, path } = splitUrl(request.url);
  const row = useRef();

  // the detail panel takes the lower part of the list, where this row may have been
  useEffect(() => {
    if (open) row.current.scrollIntoView({ block: "nearest" });
  }, [open]);

  const failed = request.state === "failed" || request.status >= 400;

  return (
    <div ref={row} className={cx(Styles.request, open && Styles.open, failed && Styles.failed)}>
      <button className={Styles.summary} aria-pressed={open} title={request.url} onClick={() => onOpen(open ? "" : request.id)}>
        <span className={Styles.status}>{request.state === "failed" ? "ERR" : request.status || "…"}</span>
        <span className={Styles.method}>{request.method}</span>
        <span className={Styles.url}>
          <span className={Styles.path}>{path}</span>
          <span className={Styles.host}>{host}</span>
        </span>
        <span className={Styles.duration}>{formatDuration(request)}</span>
      </button>
      <CopyButton className={cx(Styles.button, Styles.copy)} getText={() => requestText(request)} />
    </div>
  );
};

export default memo(RequestRow);
