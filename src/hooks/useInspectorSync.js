import { useEffect } from "react";

// Store
import useInspectorStore from "@/store/useInspectorStore";

// Utils
import { invoke, on } from "@/utils/bridge";

// the one place where main-process events reach the store
const useInspectorSync = () => {
  const applyEvents = useInspectorStore((state) => state.applyEvents);
  const setPinned = useInspectorStore((state) => state.setPinned);

  useEffect(() => {
    const off = on("events", applyEvents);
    invoke("ready").then(({ pinned }) => setPinned(pinned));
    return off;
  }, [applyEvents, setPinned]);
};

export default useInspectorSync;
