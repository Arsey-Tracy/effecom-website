export const SESSION_COOKIE_NAME = "effecom_session";
export const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

function cookieAttributes(secure: boolean) {
  return `Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function activeSessionCookie(secure: boolean) {
  return `${SESSION_COOKIE_NAME}=1; Max-Age=${SESSION_COOKIE_MAX_AGE}; ${cookieAttributes(secure)}`;
}

export function clearedSessionCookie(secure: boolean) {
  return `${SESSION_COOKIE_NAME}=; Max-Age=0; ${cookieAttributes(secure)}`;
}

export function isSecureRequest() {
  return process.env.NODE_ENV === "production";
}
