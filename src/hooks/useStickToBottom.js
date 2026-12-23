import { useLayoutEffect, useRef } from "react";

// keeps a list scrolled to its newest row, unless the user scrolled up to read
const useStickToBottom = (rows) => {
  const ref = useRef();
  const stuck = useRef(true);

  useLayoutEffect(() => {
    if (stuck.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [rows]);

  const onScroll = ({ currentTarget: el }) => {
    stuck.current = el.scrollHeight - el.scrollTop - el.clientHeight < 30;
  };

  return { ref, onScroll };
};

export default useStickToBottom;
