import { useState } from "react";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Utils
import { invoke } from "@/utils/bridge";
import { cx } from "@/utils/shortcuts";
import { previewText, valueText } from "@/utils/remote";

// Styles
import Styles from "./styles.module.scss";

const LONG = 2000;

const Name = ({ name }) => name && <span className={Styles.name}>{name}: </span>;

const Leaf = ({ name, value }) => {
  const [full, setFull] = useState(false);
  const text = valueText(value);
  const quoted = name && value.type === "string";
  const shown = full ? text : text.slice(0, LONG);

  return (
    <span className={cx(Styles.leaf, Styles[value.subtype || value.type])}>
      <Name name={name} />
      {quoted ? `"${shown}"` : shown}
      {shown.length < text.length && (
        <button className={Styles.more} onClick={() => setFull(true)}>
          … show all
        </button>
      )}
    </span>
  );
};

// an object of the running app; its properties are only read when it's opened
const Branch = ({ name, value }) => {
  const key = useInspectorStore(currentKey);
  const [open, setOpen] = useState(false);
  const [children, setChildren] = useState();
  const [error, setError] = useState("");

  const toggle = async () => {
    setOpen(!open);
    if (open || children) return;
    try {
      setChildren(await invoke("properties", { key, objectId: value.objectId }));
      setError("");
    } catch {
      setError("No longer in the app's memory");
    }
  };

  return (
    <span className={Styles.branch}>
      <button className={Styles.toggle} aria-expanded={open} onClick={toggle}>
        <span className={Styles.arrow}>{open ? "▾" : "▸"}</span>
        <Name name={name} />
        {previewText(value)}
      </button>
      {open && (
        <span className={Styles.children}>
          {error && <span className={Styles.note}>{error}</span>}
          {children?.length === 0 && <span className={Styles.note}>Empty</span>}
          {children?.map((child) => (
            <ObjectTree key={child.name} name={child.name} value={child.value} />
          ))}
        </span>
      )}
    </span>
  );
};

const ObjectTree = ({ name, value }) => {
  const expandable = value.objectId && value.type === "object" && value.subtype !== "error";
  if (expandable) return <Branch name={name} value={value} />;
  return <Leaf name={name} value={value} />;
};

export default ObjectTree;
