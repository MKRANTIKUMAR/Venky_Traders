import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const production = process.env.NODE_ENV === "production";

  // The public site only serves content. There are no submissions or Server Actions.
  if (production && request.method !== "GET" && request.method !== "HEAD") {
    return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  const nonce = crypto.randomUUID();
  const policy = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'${production ? "" : " 'unsafe-eval'"}`,
    "script-src-attr 'none'",
    production ? `style-src 'self' 'nonce-${nonce}'` : "style-src 'self' 'unsafe-inline'",
    // Next Image and Motion set style attributes for sizing and transforms.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'none'",
    // The same-origin mobile preview exists only during development.
    production ? "frame-ancestors 'none'" : "frame-ancestors 'self'",
    production ? "frame-src 'none'" : "frame-src 'self'",
  ].join("; ");

  // Next reads the request policy to put this response's nonce on its own scripts.
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  headers.set("x-nonce", nonce);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: "/((?!_next/static/|_next/image$|images/[^/]+\\.webp$|icon\\.svg$).*)",
};
