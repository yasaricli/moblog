import { useMemo, useState } from "react";

// Partials
import RequestRow from "./RequestRow";
import RequestDetail from "./RequestDetail";

// Hooks
import useStickToBottom from "@/hooks/useStickToBottom";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Utils
import { isFailed } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

const emptyText = (network, total) => {
  if (!network) return "This app's React Native version doesn't report network traffic to debuggers.";
  if (total) return "No requests match the filter.";
  return "No requests yet. Only requests made while Moblog is open are listed.";
};

const NetworkList = () => {
  const requests = useInspectorStore((state) => state.requests[currentKey(state)]);
  const network = useInspectorStore((state) => state.apps.find((app) => app.key === currentKey(state))?.network);
  const filter = useInspectorStore((state) => state.filter);
  const failedOnly = useInspectorStore((state) => state.failedOnly);
  const [openId, setOpenId] = useState("");

  const rows = useMemo(() => {
    const query = filter.toLowerCase();
    return (requests || []).filter((r) => (!failedOnly || isFailed(r)) && `${r.method} ${r.status || ""} ${r.url}`.toLowerCase().includes(query));
  }, [requests, filter, failedOnly]);
  const scroll = useStickToBottom(rows);
  const open = requests?.find((r) => r.id === openId);

  return (
    <>
      <div className={Styles.list} {...scroll}>
        {!rows.length && <p className={Styles.empty}>{emptyText(network, requests?.length)}</p>}
        {rows.map((request) => (
          <RequestRow key={request.id} request={request} open={request.id === openId} onOpen={setOpenId} />
        ))}
      </div>
      {open && <RequestDetail key={open.id} request={open} onClose={() => setOpenId("")} />}
    </>
  );
};

export default NetworkList;
