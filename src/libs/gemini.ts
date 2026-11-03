import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { env } from "@/configs/env";

const gemini = createGoogleGenerativeAI({ apiKey: env.GEMINI_API_KEY });

export const answerModel = gemini("gemini-3.5-flash-lite");
export const videoModel = gemini("gemini-3.5-flash-lite");
