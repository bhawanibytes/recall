import { QdrantClient } from "@qdrant/js-client-rest";
import { env } from "@/configs/env";

export const qdrant = new QdrantClient({
  url: env.QDRANT_URL,
  apiKey: env.QDRANT_API_KEY,
});
