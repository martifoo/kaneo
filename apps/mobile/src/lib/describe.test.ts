import { afterEach, expect, it, vi } from "vite-plus/test";
import de from "@i18n/de-DE.json";
import { i18n } from "./i18n";
import { describeNotification } from "./describe";

vi.mock("./api/client", () => ({ resolveUrl: (url: string) => url }));
afterEach(async () => {
  await i18n.changeLanguage("en-US");
});

it("localizes watched assignment changes at render time", async () => {
  i18n.addResourceBundle("de-DE", "mobile", de.mobile, true, true);
  const notification = {
    id: "notification-1",
    userId: "user-1",
    type: "task_watched_assignee_changed",
    title: "Task assignee changed",
    content: "English fallback",
    eventData: { taskTitle: "Sommerfest" },
    createdAt: "2026-11-27T00:00:00Z",
  };
  await i18n.changeLanguage("de-DE");
  expect(describeNotification(notification)).toEqual({
    title: "Zuständigkeit geändert",
    body: "Die zuständige Person für Sommerfest hat sich geändert.",
  });
  await i18n.changeLanguage("en-US");
  expect(describeNotification(notification)).toEqual({
    title: "Task assignee changed",
    body: "The assignee of Sommerfest changed.",
  });
  expect(
    describeNotification({ ...notification, eventData: {} }).body,
  ).toBeNull();
});
