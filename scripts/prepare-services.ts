/** Creates what the app needs in the storage and in Qdrant. Safe to repeat. */
import {
  CreateBucketCommand,
  ListBucketsCommand,
  PutBucketCorsCommand,
} from "@aws-sdk/client-s3";
import { env } from "@/configs/env";
import { storage } from "@/libs/storage";
import { createPieceCollection } from "@/modules/search/piece-store";

async function createBucket() {
  const { Buckets = [] } = await storage.send(new ListBucketsCommand());
  if (Buckets.some((bucket) => bucket.Name === env.S3_BUCKET)) return;
  await storage.send(new CreateBucketCommand({ Bucket: env.S3_BUCKET }));
}

/** Without this, browsers refuse to exchange files with the storage directly. */
async function allowAccessFromBrowsers() {
  await storage.send(
    new PutBucketCorsCommand({
      Bucket: env.S3_BUCKET,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: ["*"],
            AllowedMethods: ["GET", "PUT"],
            AllowedHeaders: ["content-type"],
          },
        ],
      },
    }),
  );
}

await createBucket();
await allowAccessFromBrowsers();
await createPieceCollection();
console.log("The storage and Qdrant are ready.");
