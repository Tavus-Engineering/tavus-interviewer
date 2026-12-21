import type { RouteRequest, RouteResponse } from "./types.js";

export async function conversationEnd(req: RouteRequest): Promise<RouteResponse> {
  if (req.method !== "POST") return { status: 405, body: { error: "Method not allowed" } };
  return { status: 403, body: { error: "Ending conversations is unavailable until private session access is enabled." } };
}
