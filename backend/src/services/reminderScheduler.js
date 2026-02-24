import cron from "node-cron";
import { runDeadlineReminderJob } from "../controllers/notificationController.js";

export const startReminderScheduler = () => {
  const cronExpr = process.env.REMINDER_CRON || "0 * * * *";
  cron.schedule(cronExpr, async () => {
    try {
      const result = await runDeadlineReminderJob();
      if (result.created || result.emailsSent) {
        console.log(
          `Reminder job completed: notifications=${result.created}, emails=${result.emailsSent}`
        );
      }
    } catch (error) {
      console.error("Reminder scheduler failed:", error.message);
    }
  });
  console.log(`Reminder scheduler active with cron "${cronExpr}"`);
};

