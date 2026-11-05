import { createUIMessageStreamResponse } from "ai";
import { getCurrentUserId } from "@/modules/accounts/current-user";
import { answerInChat } from "@/modules/chat/answer-in-chat";
import { chatRequestSchema } from "@/modules/chat/chat-message";

export async function POST(request: Request) {
  const userId = await getCurrentUserId(request.headers);
  if (!userId) return new Response("Please sign in first.", { status: 401 });

  const body = chatRequestSchema.safeParse(await request.json());
  if (!body.success) {
    return new Response("This question is empty or too long.", { status: 400 });
  }

  return createUIMessageStreamResponse({
    stream: answerInChat(userId, body.data),
  });
}
