import { NextResponse } from "next/server";
import {
  activeSessionCookie,
  clearedSessionCookie,
  isSecureRequest,
} from "@/lib/auth-cookie";

export const maxDuration = 240;

const backendOrigin = (
  process.env.EFFECOM_BACKEND_URL ??
  (process.env.NODE_ENV === "production"
    ? "https://effecom-backend.onrender.com"
    : "http://127.0.0.1:8000")
)
  .replace(/\/+$/, "")
  .replace(/^http:\/\/localhost(?=[:/]|$)/i, "http://127.0.0.1");

const hopByHopHeaders = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyRequest(request: Request, context: RouteContext) {
  const { path } = await context.params;
  const upstreamUrl = new URL(
    `/api/v1/${path.map(encodeURIComponent).join("/")}/`,
    backendOrigin,
  );
  upstreamUrl.search = new URL(request.url).search;

  const headers = new Headers(request.headers);
  for (const header of hopByHopHeaders) headers.delete(header);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const isJsonRequest = headers
    .get("content-type")
    ?.toLowerCase()
    .includes("application/json");
  const isSpeechToTextRequest =
    request.method === "POST" && path.length === 1 && path[0] === "stt";

  try {
    // Keep STT uploads buffered so the backend receives a known content length.
    const body = hasBody
      ? isJsonRequest || isSpeechToTextRequest
        ? await request.arrayBuffer()
        : request.body
      : undefined;
    const init: RequestInit & { duplex?: "half" } = {
      method: request.method,
      headers,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(220_000),
    };
    if (hasBody && !isJsonRequest && !isSpeechToTextRequest) {
      init.duplex = "half";
    }

    const upstream = await fetch(upstreamUrl, init);
    const responseHeaders = new Headers();
    upstream.headers.forEach((value, name) => {
      if (name !== "set-cookie" && !hopByHopHeaders.has(name)) {
        responseHeaders.set(name, value);
      }
    });
    for (const cookie of upstream.headers.getSetCookie()) {
      responseHeaders.append("set-cookie", cookie);
    }

    const authAction = path.join("/");
    if (
      upstream.ok &&
      (authAction === "auth/login" || authAction === "auth/register")
    ) {
      responseHeaders.append(
        "set-cookie",
        activeSessionCookie(isSecureRequest()),
      );
    } else if (upstream.ok && authAction === "auth/logout") {
      responseHeaders.append(
        "set-cookie",
        clearedSessionCookie(isSecureRequest()),
      );
    }

    return new Response(
      [204, 304].includes(upstream.status) ? null : upstream.body,
      {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: responseHeaders,
      },
    );
  } catch (error) {
    console.error("Backend API proxy request failed.", error);
    const timedOut =
      error instanceof DOMException && error.name === "TimeoutError";
    return NextResponse.json(
      {
        error: timedOut
          ? "The backend request timed out. Please try again."
          : "The backend could not be reached. Please try again.",
      },
      { status: timedOut ? 504 : 502 },
    );
  }
}

export const GET = proxyRequest;
export const HEAD = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
