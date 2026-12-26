import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client.js";

const EMPTY = { path: null, data: null, error: null };

// Gọi GET mỗi khi path đổi. path là null thì không gọi.
// reload tải lại ngầm: vẫn giữ dữ liệu cũ trên màn hình cho tới khi có dữ liệu mới.
export function useFetch(path) {
  const [state, setState] = useState(EMPTY);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    const { signal } = controller;
    api.get(path, { signal }).then(
      (data) => {
        if (!signal.aborted) setState({ path, data, error: null });
      },
      (error) => {
        if (signal.aborted) return;
        setState((current) =>
          current.path === path && current.data ? current : { path, data: null, error },
        );
      },
    );
    return () => controller.abort();
  }, [path, version]);

  const reload = useCallback(() => {
    setState((current) => (current.error ? EMPTY : current));
    setVersion((current) => current + 1);
  }, []);

  const { data, error } = state.path === path ? state : EMPTY;
  return { data, error, reload };
}
