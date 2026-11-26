import { eq } from "drizzle-orm";
import type db from "../../database";
import {
  taskWatcherTable,
  userNotificationPreferenceTable,
} from "../../database/schema";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function autoWatchCreatedTask(
  tx: Transaction,
  taskId: string,
  userId: string,
) {
  const preference = await tx.query.userNotificationPreferenceTable.findFirst({
    where: eq(userNotificationPreferenceTable.userId, userId),
    columns: { autoWatchCreatedTasks: true },
  });
  if (preference?.autoWatchCreatedTasks) {
    await tx
      .insert(taskWatcherTable)
      .values({ taskId, userId })
      .onConflictDoNothing();
  }
}
