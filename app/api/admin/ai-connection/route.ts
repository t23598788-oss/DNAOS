import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { SUPER_ADMIN_ONLY } from "@/core/auth/session";
import { clearConnectorCache, loadConnectors, logConnectorLifecycleEvent } from "@/core/connector-loader";
import { updateConnector } from "@/gateway/connectors";
import { supabaseAdmin } from "@/services/supabase/queries";
import { findUsableSystemGeminiConnectors } from "@/services/ai/geminiCredential";
import { GEMINI_DEFAULT_MODEL } from "@/services/ai/adapters";
import { GEMINI_API_URL } from "@/services/ai/geminiEndpoint";
import { assertProviderMutationAllowed } from "../provider-settings/_lib/providerCredentialMeta";

const respond = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

async function readActiveConnector(db: ReturnType<typeof supabaseAdmin>) {
  clearConnectorCache();
  const matches = findUsableSystemGeminiConnectors(await loadConnectors(db));
  return { connector: matches.length === 1 ? matches[0] : null, ambiguous: matches.length > 1 };
}

export async function GET() {
  const auth = await requireAuth(SUPER_ADMIN_ONLY);
  if (auth instanceof NextResponse) return auth;

  try {
    const { connector, ambiguous } = await readActiveConnector(supabaseAdmin());
    return respond({
      ok: true,
      apiUrl: GEMINI_API_URL,
      configured: typeof connector?.secret.api_key === "string" && Boolean(connector.secret.api_key),
      available: Boolean(connector),
      ambiguous,
    });
  } catch {
    return respond({ error: "CONNECTOR_READ_FAILED" }, 503);
  }
}

export async function PUT(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return respond({ error: "INVALID_ORIGIN" }, 403);
  }
  const auth = await requireAuth(SUPER_ADMIN_ONLY);
  if (auth instanceof NextResponse) return auth;

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("apiUrl" in body) || !("apiKey" in body) ||
      typeof body.apiUrl !== "string" || body.apiUrl.trim().replace(/\/$/, "") !== GEMINI_API_URL ||
      typeof body.apiKey !== "string" || !/^[A-Za-z0-9._-]{20,512}$/.test(body.apiKey.trim())) {
    return respond({ error: "INVALID_SETTINGS" }, 400);
  }
  const apiKey = body.apiKey.trim();

  try {
    const db = supabaseAdmin();
    const { connector, ambiguous } = await readActiveConnector(db);
    if (!connector) return respond({ error: ambiguous ? "AMBIGUOUS_CONNECTOR" : "NO_ACTIVE_CONNECTOR" }, 409);
    const sameKey = connector.secret.api_key === apiKey;
    if (!sameKey && !(await assertProviderMutationAllowed(db, "gemini", "rotate")).allowed) {
      return respond({ error: "OWNER_APPROVAL_REQUIRED" }, 403);
    }

    // Check the configured model with the exact origin and key header used by the adapter.
    // Metadata verification sends no workspace prompt or business data.
    const model = process.env.AI_GATEWAY_GEMINI_MODEL ?? GEMINI_DEFAULT_MODEL;
    try {
      const response = await fetch(`${GEMINI_API_URL}/models/${encodeURIComponent(model)}`, {
        headers: { "x-goog-api-key": apiKey },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return respond({ error: "GEMINI_VERIFICATION_FAILED", providerStatus: response.status }, 422);
      const metadata = await response.json() as { name?: string; supportedGenerationMethods?: string[] };
      if (metadata.name !== `models/${model}` || !metadata.supportedGenerationMethods?.includes("generateContent")) {
        return respond({ error: "MODEL_NOT_AVAILABLE" }, 422);
      }
    } catch {
      return respond({ error: "GEMINI_UNAVAILABLE" }, 502);
    }

    if (!sameKey) {
      const updated = await updateConnector(connector.id, { secret: { api_key: apiKey } }, connector.updated_at);
      if (!updated) return respond({ error: "CONNECTOR_CHANGED" }, 409);
      await logConnectorLifecycleEvent(db, connector.id, "rotated", {
        note: "Workspace AI: api_key verified against the configured Gemini model",
        actorUserId: auth.id,
      });
    }
    return respond({ ok: true, changed: !sameKey });
  } catch {
    return respond({ error: "CONNECTOR_UPDATE_FAILED" }, 503);
  }
}
