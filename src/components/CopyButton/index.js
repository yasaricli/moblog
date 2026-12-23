import { useEffect, useState } from "react";

const LABELS = { idle: "Copy request", copied: "Copied", failed: "Copy failed" };

const CopyButton = ({ className, getText }) => {
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () => navigator.clipboard.writeText(getText()).then(() => setState("copied"), () => setState("failed"));

  return (
    <button className={className} onClick={copy}>
      {LABELS[state]}
    </button>
  );
};

export default CopyButton;
