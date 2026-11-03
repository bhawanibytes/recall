import { Queue } from "bullmq";
import { REDIS_PREFIX, redisConnection } from "@/libs/redis";
import { fileJobSchema, type FileJob } from "./file-job";

export const FILE_QUEUE = "files";

const fileQueue = new Queue<FileJob>(FILE_QUEUE, {
  connection: redisConnection,
  prefix: REDIS_PREFIX,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: true,
    removeOnFail: { count: 100 },
  },
});

/** The worker reads the file soon. Adding the same file twice has no effect. */
export async function queueFile(job: FileJob) {
  await fileQueue.add("read", fileJobSchema.parse(job), { jobId: job.fileId });
}
