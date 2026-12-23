import { useState } from "react";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Utils
import { invoke } from "@/utils/bridge";

// Styles
import Styles from "./styles.module.scss";

const isLibrary = ({ file, collapse }) => collapse || !file || file.includes("/node_modules/");

const shortPath = (file) => (file || "").split("/").slice(-3).join("/");

const Frames = ({ frames }) => (
  <ol className={Styles.frames}>
    {frames.map(({ methodName, file, lineNumber }, i) => (
      <li key={i} title={file}>
        {methodName || "anonymous"} <span>{`${shortPath(file)}:${lineNumber}`}</span>
      </li>
    ))}
  </ol>
);

// where an error came from; Metro is only asked when it's opened
const Stack = ({ frames }) => {
  const key = useInspectorStore(currentKey);
  const [stack, setStack] = useState();
  const [failed, setFailed] = useState(false);

  const load = ({ currentTarget }) => {
    if (!currentTarget.open || stack) return;
    setFailed(false);
    invoke("stack", { key, frames }).then(setStack, () => setFailed(true));
  };

  const own = stack?.filter((frame) => !isLibrary(frame));
  const library = stack?.filter(isLibrary);

  return (
    <details className={Styles.stack} onToggle={load}>
      <summary>Stack</summary>
      {failed && <div className={Styles.frames}><p>Metro couldn&apos;t find the source files.</p></div>}
      {!failed && !stack && <div className={Styles.frames}><p>Loading…</p></div>}
      {stack && <Frames frames={own} />}
      {library?.length > 0 && (
        <details>
          <summary>{`${library.length} from libraries`}</summary>
          <Frames frames={library} />
        </details>
      )}
    </details>
  );
};

export default Stack;
