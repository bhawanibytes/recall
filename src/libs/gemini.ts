import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { env } from "@/configs/env";

const gemini = createGoogleGenerativeAI({ apiKey: env.GEMINI_API_KEY });

export const chatModel = gemini(env.GEMINI_CHAT_MODEL);

/** Each model has its own free limit, so videos never slow down the chat. */
export const videoModel = gemini(env.GEMINI_VIDEO_MODEL);
