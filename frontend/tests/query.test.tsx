// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useScopedQuery } from "../src/hooks/useScopedQuery";

it("aborts an obsolete request and ignores its late completion after the new result arrives", async () => {
  const pending = new Map<
    string,
    { finish: (value: string) => void; signal: AbortSignal }
  >();
  const load = (key: string, signal: AbortSignal) =>
    new Promise<string>((finish) => pending.set(key, { finish, signal }));
  const hook = renderHook(({ key }) => useScopedQuery(key, load), {
    initialProps: { key: "first" },
  });
  hook.rerender({ key: "second" });
  expect(pending.get("first")?.signal.aborted).toBe(true);
  expect(hook.result.current.status).toBe("loading");
  await act(async () => pending.get("second")!.finish("new scope"));
  await act(async () => pending.get("first")!.finish("obsolete"));
  expect(hook.result.current).toEqual({ status: "ready", data: "new scope" });
  hook.unmount();
  expect(pending.get("second")?.signal.aborted).toBe(true);
});
