
import { apiError, writesAllowed } from "../http";
import { createPurchase } from "../services/purchase";
import {publishOrder, type EventEnv} from "../services/events";

type OrderEnv = EventEnv & {
  DB: D1Database;
  WRITES_ENABLED?: string;
};

function positiveInteger(
  value: unknown
): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0
  );
}

export async function handleOrder(
  request: Request,
  env: OrderEnv,
  ctx?: ExecutionContext
): Promise<Response> {

  if (!writesAllowed(env.WRITES_ENABLED)) {
    return apiError(
      403,
      "WRITES_DISABLED",
      "Purchases are disabled."
    );
  }

  let body: Record<string, unknown>;

  try {
    const value = await request.json();

    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      throw new Error("Invalid body");
    }

    body = value as Record<string, unknown>;

  } catch {
    return apiError(
      400,
      "INVALID_INPUT",
      "Invalid JSON body."
    );
  }

  const {
    customerId,
    bookId,
    qty,
    requestKey
  } = body;

  if (
    !positiveInteger(customerId) ||
    !positiveInteger(bookId) ||
    !positiveInteger(qty) ||
    typeof requestKey !== "string" ||
    requestKey.length < 1 ||
    requestKey.length > 200 ||
    requestKey.trim() !== requestKey ||
    requestKey.includes("\0")
  ) {
    return apiError(
      400,
      "INVALID_INPUT",
      "Invalid purchase input."
    );
  }

  try {
    const response = await createPurchase(env.DB, {
      customerId,
      bookId,
      qty,
      requestKey
    });
    if(response.ok) {
      const publication=publishOrder(env,requestKey);
      if(ctx) ctx.waitUntil(publication); else await publication;
    }
    return response;

  } catch {
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Purchase could not be completed."
    );
  }
}
