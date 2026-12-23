import { useEffect, useState } from "react";

// Components
import CopyButton from "@/components/CopyButton";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Utils
import { invoke } from "@/utils/bridge";
import { curlText, formatDuration, formatSize, formatTime, prettyJson } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

const Headers = ({ title, headers = {} }) => (
  <details className={Styles.section}>
    <summary>{`${title} (${Object.keys(headers).length})`}</summary>
    <dl className={Styles.headers}>
      {Object.entries(headers).map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  </details>
);

const Body = ({ request }) => {
  const key = useInspectorStore(currentKey);
  const [body, setBody] = useState();
  const { id, state, mimeType, error } = request;

  useEffect(() => {
    if (state !== "done") return;
    let gone = false;
    const show = (next) => !gone && setBody(next);
    invoke("body", { key, id, mimeType }).then(show, () => show({ note: "The app no longer has this response." }));
    return () => {
      gone = true;
    };
  }, [key, id, state, mimeType]);

  if (state === "failed") return <p className={Styles.note}>{error}</p>;
  if (!body) return <p className={Styles.note}>Loading…</p>;
  if (body.note) return <p className={Styles.note}>{body.note}</p>;
  // eslint-disable-next-line @next/next/no-img-element
  if (body.image) return <img className={Styles.image} src={body.image} alt="Response" />;
  if (!body.text) return <p className={Styles.note}>Empty response</p>;
  return <pre className={Styles.code}>{prettyJson(body.text)}</pre>;
};

const RequestDetail = ({ request, onClose }) => (
  <section className={Styles.detail}>
    <header className={Styles.head}>
      <span className={Styles.meta}>
        {[request.method, request.status, formatDuration(request), formatSize(request.size), formatTime(request.time)].filter(Boolean).join(" · ")}
      </span>
      <CopyButton className={Styles.copy} label="Copy as cURL" getText={() => curlText(request)} />
      <button className={Styles.close} aria-label="Close" onClick={onClose}>
        ×
      </button>
    </header>
    <p className={Styles.url}>{request.url}</p>
    {request.payload && (
      <details className={Styles.section} open>
        <summary>Request body</summary>
        <pre className={Styles.code}>{prettyJson(request.payload)}</pre>
      </details>
    )}
    <details className={Styles.section} open>
      <summary>Response</summary>
      <Body request={request} />
    </details>
    <Headers title="Request headers" headers={request.requestHeaders} />
    <Headers title="Response headers" headers={request.responseHeaders} />
  </section>
);

export default RequestDetail;
