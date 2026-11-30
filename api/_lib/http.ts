import { toApiError } from "./gemini.js";

/** Wraps a JSON POST handler: parses the body and turns errors into short JSON messages. */
export async function handleJson(
  request: Request,
  run: (body: Record<string, unknown>) => Promise<unknown>,
): Promise<Response> {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    // Empty or invalid body: handlers validate their own fields.
  }
  try {
    const result = await run(body);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const apiError = toApiError(err);
    return Response.json(
      { error: apiError.message, status: apiError.status },
      { status: apiError.status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
