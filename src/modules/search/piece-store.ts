import { qdrant } from "@/libs/qdrant";
import { pieceSchema, type Piece } from "./piece";

const COLLECTION = "pieces";
const MAX_RESULTS = 6;

/** Qdrant runs both models itself, so the app only sends text. */
const MEANING_MODEL = "intfloat/multilingual-e5-small";
const MEANING_VECTOR_SIZE = 384;
const KEYWORD_MODEL = "qdrant/bm25";

export async function createPieceCollection() {
  const { exists } = await qdrant.collectionExists(COLLECTION);
  if (exists) return;

  await qdrant.createCollection(COLLECTION, {
    vectors: { meaning: { size: MEANING_VECTOR_SIZE, distance: "Cosine" } },
    sparse_vectors: { keywords: { modifier: "idf" } },
  });
  await qdrant.createPayloadIndex(COLLECTION, {
    field_name: "ownerId",
    field_schema: "keyword",
  });
  await qdrant.createPayloadIndex(COLLECTION, {
    field_name: "fileId",
    field_schema: "keyword",
  });
}

/** Replaces everything that was saved for this file before. */
export async function savePieces(
  ownerId: string,
  fileId: string,
  pieces: Piece[],
) {
  const points = pieces.map((piece) => ({
    id: crypto.randomUUID(),
    vector: {
      meaning: { text: piece.text, model: MEANING_MODEL },
      keywords: { text: piece.text, model: KEYWORD_MODEL },
    },
    payload: { ownerId, ...piece },
  }));

  await deletePieces(fileId);
  await qdrant.upsert(COLLECTION, { points, wait: true });
}

export async function deletePieces(fileId: string) {
  await qdrant.delete(COLLECTION, {
    filter: { must: [{ key: "fileId", match: { value: fileId } }] },
    wait: true,
  });
}

// change the file owner
export async function changePieceOwner(oldOwnerId: string, newOwnerId: string) {
  await qdrant.setPayload(COLLECTION, {
    payload: { ownerId: newOwnerId },
    filter: { must: [{ key: "ownerId", match: { value: oldOwnerId } }] },
    wait: true,
  });
}

/** Finds the owner's pieces that fit the question by meaning or by keywords. fused by rrf */
export async function findPieces(
  ownerId: string,
  question: string,
  fileId?: string,
) {
  const conditions = [{ key: "ownerId", match: { value: ownerId } }];
  if (fileId) conditions.push({ key: "fileId", match: { value: fileId } });
  const filter = { must: conditions };

  const { points } = await qdrant.query(COLLECTION, {
    prefetch: [
      {
        query: { text: question, model: MEANING_MODEL },
        using: "meaning",
        filter,
      },
      {
        query: { text: question, model: KEYWORD_MODEL },
        using: "keywords",
        filter,
      },
    ],
    // Merges both lists: pieces near the top of either list come first
    query: { fusion: "rrf" },
    limit: MAX_RESULTS,
    with_payload: true,
  });
  return points.map((point) => pieceSchema.parse(point.payload));
}
