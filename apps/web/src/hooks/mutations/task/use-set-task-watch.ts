import { useMutation, useQueryClient } from "@tanstack/react-query";
import type getTask from "@/fetchers/task/get-task";
import { setTaskWatch } from "@/fetchers/task/set-task-watch";

export function useSetTaskWatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, watching }: { taskId: string; watching: boolean }) =>
      setTaskWatch(taskId, watching),
    onSuccess: async (result, { taskId }) => {
      // Discard reads started before the mutation returned its authoritative state.
      await queryClient.cancelQueries({
        queryKey: ["task", taskId],
        exact: true,
      });
      queryClient.setQueryData<Awaited<ReturnType<typeof getTask>>>(
        ["task", taskId],
        (task) => (task ? { ...task, isWatching: result.watching } : task),
      );
    },
  });
}
