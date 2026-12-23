// Components
import Logo from "@/components/Logo";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Utils
import { send } from "@/utils/bridge";
import { cx } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

const label = ({ name, device, connected }) => `${name}${device && ` · ${device}`}${connected ? "" : " (closed)"}`;

const Toolbar = () => {
  const apps = useInspectorStore((state) => state.apps);
  const activeKey = useInspectorStore((state) => state.activeKey);
  const selectedKey = useInspectorStore((state) => state.selectedKey);
  const key = useInspectorStore(currentKey);
  const pinned = useInspectorStore((state) => state.pinned);
  const select = useInspectorStore((state) => state.select);
  const clear = useInspectorStore((state) => state.clear);
  const togglePinned = useInspectorStore((state) => state.togglePinned);

  const active = apps.find((app) => app.key === activeKey);
  const connected = apps.find((app) => app.key === key)?.connected;

  return (
    <header className={Styles.toolbar}>
      <Logo />
      <span className={cx(Styles.dot, connected && Styles.live)} />
      <select className={Styles.picker} aria-label="App" value={selectedKey} onChange={(e) => select(e.target.value)}>
        <option value="">{active ? `Auto: ${label(active)}` : "Auto"}</option>
        {apps.map((app) => (
          <option key={app.key} value={app.key}>
            {label(app)}
          </option>
        ))}
      </select>
      <button className={Styles.button} aria-pressed={pinned} title="Keep the window above other apps" onClick={togglePinned}>
        On top
      </button>
      <button className={Styles.button} disabled={!connected} title="Reload the app (⌘R)" onClick={() => send("reload", key)}>
        Reload
      </button>
      <button className={Styles.button} disabled={!key} onClick={() => clear(key)}>
        Clear
      </button>
    </header>
  );
};

export default Toolbar;
