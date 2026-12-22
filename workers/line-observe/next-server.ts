/**
 * Minimal `next/server` surface for the standalone Cloudflare artifact.
 *
 * The LINE Observe route is written against NextRequest/NextResponse, which are
 * thin wrappers over the platform Request/Response. This module supplies exactly
 * the members the route uses, so the route file itself is imported and executed
 * unchanged — no handler, signature check, or business logic is copied here.
 */

export class NextRequest extends Request {
  /** Reserved for parity with Next; the route never reads it. */
  readonly nextUrl: URL;

  constructor(input: Request | string, init?: RequestInit) {
    super(input as Request, init);
    this.nextUrl = new URL(typeof input === "string" ? input : input.url);
  }
}

export class NextResponse extends Response {
  static json(body: unknown, init?: { status?: number; headers?: Record<string, string> }) {
    return new Response(JSON.stringify(body), {
      status: init?.status ?? 200,
      headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    });
  }
}
