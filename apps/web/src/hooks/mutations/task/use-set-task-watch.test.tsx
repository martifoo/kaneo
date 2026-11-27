import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vite-plus/test";
import { setTaskWatch } from "@/fetchers/task/set-task-watch";
import { useSetTaskWatch } from "./use-set-task-watch";

vi.mock("@/fetchers/task/set-task-watch", () => ({ setTaskWatch: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it.each([true, false])(
  "keeps watching=%s when an older task read finishes",
  async (watching) => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const key = ["task", "task-1"];
    const oldTask = {
      id: "task-1",
      title: "Keep this title",
      isWatching: !watching,
    };
    client.setQueryData(key, oldTask);
    let finishRead!: (value: typeof oldTask) => void;
    const read = client
      .fetchQuery({
        queryKey: key,
        queryFn: () =>
          new Promise<typeof oldTask>((resolve) => {
            finishRead = resolve;
          }),
      })
      .catch(() => undefined);
    vi.mocked(setTaskWatch).mockResolvedValue({ watching });
    const { result } = renderHook(() => useSetTaskWatch(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    await act(async () => {
      await result.current.mutateAsync({ taskId: "task-1", watching });
    });
    finishRead(oldTask);
    await read;
    expect(client.getQueryData(key)).toEqual({
      ...oldTask,
      isWatching: watching,
    });
    client.clear();
  },
);
