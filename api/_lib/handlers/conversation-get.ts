import type { RouteRequest, RouteResponse } from "./types.js";

export async function conversationGet(req: RouteRequest): Promise<RouteResponse> {
  if (req.method !== "GET") return { status: 405, body: { error: "Method not allowed" } };
  return { status: 403, body: { error: "Conversation reports are unavailable until private session access is enabled." } };
}
