/** Reads the files in the queue and deletes old data. Runs next to the app as its own process. */
import { Worker } from "bullmq";
import { REDIS_PREFIX, redisConnection } from "@/libs/redis";
import { deleteOldData } from "@/modules/clean-up/delete-old-data";
import { fileJobSchema } from "@/modules/files/file-job";
import { setFileStatus } from "@/modules/files/file-status";
import { FILE_QUEUE } from "@/modules/files/file-queue";
import { processFile } from "@/modules/files/process-file";
import { deletePieces } from "@/modules/search/piece-store";

const ONE_DAY = 24 * 60 * 60 * 1000;

const worker = new Worker(
  FILE_QUEUE,
  async (job) => {
    const fileJob = fileJobSchema.parse(job.data);
    await processFile(fileJob);

    // Somebody can delete a file while it is being read
    const fileExists = await setFileStatus(fileJob.fileId, "ready");
    if (!fileExists) await deletePieces(fileJob.fileId);
  },
  {
    connection: redisConnection,
    prefix: REDIS_PREFIX,
    concurrency: 2,
    // Fewer checks while nothing happens, because the free Redis counts every
    // command. New files still start at once
    drainDelay: 5 * 60, // in seconds
    stalledInterval: 5 * 60 * 1000, // in milliseconds
  },
);

worker.on("ready", () => console.log("Waiting for files"));
worker.on("completed", (job) => console.log(`Read file ${job.id}`));
worker.on("failed", async (job, error) => {
  console.error(`Could not read file ${job?.id}: ${error.message}`);

  // BullMQ sets this after the last attempt
  if (job?.finishedOn) await setFileStatus(job.data.fileId, "failed");
});
worker.on("error", (error) => console.error(error.message));

async function cleanUp() {
  try {
    await deleteOldData();
  } catch (error) {
    console.error("Could not delete old data", error);
  }
}
void cleanUp();
setInterval(cleanUp, ONE_DAY);

/** Finishes the current files before a new version replaces this process. */
async function stop() {
  await worker.close();
  process.exit();
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
