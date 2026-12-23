import { useEffect, useState } from "react";

const LABELS = { copied: "Copied", failed: "Copy failed" };

const CopyButton = ({ className, label, getText }) => {
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(await getText());
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <button className={className} onClick={copy}>
      {LABELS[state] || label}
    </button>
  );
};

export default CopyButton;
