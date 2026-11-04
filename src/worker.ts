/** Reads the files in the queue. Runs next to the app as its own process. */
import { Worker } from "bullmq";
import { REDIS_PREFIX, redisConnection } from "@/libs/redis";
import { fileJobSchema } from "@/modules/files/file-job";
import { setFileStatus } from "@/modules/files/file-status";
import { FILE_QUEUE } from "@/modules/files/file-queue";
import { processFile } from "@/modules/files/process-file";

const worker = new Worker(
  FILE_QUEUE,
  async (job) => {
    const fileJob = fileJobSchema.parse(job.data);
    await processFile(fileJob);
    await setFileStatus(fileJob.fileId, "ready");
  },
  { connection: redisConnection, prefix: REDIS_PREFIX, concurrency: 2 },
);

worker.on("ready", () => console.log("Waiting for files"));
worker.on("completed", (job) => console.log(`Read file ${job.id}`));
worker.on("failed", async (job, error) => {
  console.error(`Could not read file ${job?.id}: ${error.message}`);

  // BullMQ sets this after the last attempt
  if (job?.finishedOn) await setFileStatus(job.data.fileId, "failed");
});
worker.on("error", (error) => console.error(error.message));

/** Finishes the current files before a new version replaces this process. */
async function stop() {
  await worker.close();
  process.exit();
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
