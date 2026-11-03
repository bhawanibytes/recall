import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@/configs/env";

const UPLOAD_URL_LIFETIME_IN_SECONDS = 5 * 60;
const DOWNLOAD_URL_LIFETIME_IN_SECONDS = 60 * 60;

export const storage = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
  },
  // Neon expects the bucket in the path, not in the domain
  forcePathStyle: true,
  // The browser uploads the file, so the checksum can't be known in advance
  requestChecksumCalculation: "WHEN_REQUIRED",
});

type Upload = { key: string; contentType: string; sizeInBytes: number };

/** The browser can upload exactly this file to the URL, nothing else. */
export function createUploadUrl({ key, contentType, sizeInBytes }: Upload) {
  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: key,
    ContentType: contentType,
    ContentLength: sizeInBytes,
  });
  return getSignedUrl(storage, command, {
    expiresIn: UPLOAD_URL_LIFETIME_IN_SECONDS,
    signableHeaders: new Set(["content-type", "content-length"]),
  });
}

export function createDownloadUrl(key: string) {
  const command = new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key });
  return getSignedUrl(storage, command, {
    expiresIn: DOWNLOAD_URL_LIFETIME_IN_SECONDS,
  });
}

export async function downloadFile(key: string) {
  const { Body } = await storage.send(
    new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
  );
  if (!Body) throw new Error(`The stored file ${key} is empty`);
  return Body.transformToByteArray();
}

export async function deleteFile(key: string) {
  await storage.send(
    new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
  );
}
