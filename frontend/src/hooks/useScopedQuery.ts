import { useEffect, useState } from "react";

type Result<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string };

// Include every applied query parameter in key. Callers keep the loader stable.
export function useScopedQuery<T>(
  key: string,
  load: (key: string, signal: AbortSignal) => Promise<T>,
): Result<T> {
  const [result, setResult] = useState<{ key: string; value: Result<T> }>();
  useEffect(() => {
    const controller = new AbortController();
    load(key, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted)
          setResult({ key, value: { status: "ready", data } });
      },
      (error) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            value: { status: "error", message: String(error) },
          });
      },
    );
    return () => controller.abort();
  }, [key, load]);
  return result?.key === key ? result.value : { status: "loading" };
}
