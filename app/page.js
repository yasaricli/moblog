"use client";

// Components
import Logo from "@/components/Logo";

// Partials
import Toolbar from "./partials/Toolbar";
import FilterBar from "./partials/FilterBar";
import ConsoleList from "./partials/ConsoleList";
import NetworkList from "./partials/NetworkList";

// Hooks
import useInspectorSync from "@/hooks/useInspectorSync";

// Store
import useInspectorStore, { currentKey } from "@/store/useInspectorStore";

// Styles
import Styles from "./styles.module.scss";

const HomePage = () => {
  useInspectorSync();
  const tab = useInspectorStore((state) => state.tab);
  const key = useInspectorStore(currentKey);

  return (
    <main className={Styles.page}>
      <Toolbar />
      {!key && (
        <div className={Styles.empty}>
          <Logo size={72} />
          <strong>Waiting for an app</strong>
          Start Metro and open your React Native app. It shows up here by itself.
        </div>
      )}
      {key && <FilterBar />}
      {key && tab === "console" && <ConsoleList key={key} />}
      {key && tab === "network" && <NetworkList key={key} />}
    </main>
  );
};

export default HomePage;
