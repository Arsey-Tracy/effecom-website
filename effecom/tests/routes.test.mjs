import assert from "node:assert/strict";
import { test } from "node:test";
import { apiErrorMessage } from "../lib/api-errors.ts";
import {
  getDashboardRouteForGuestPath,
  guestToolToDashboard,
  isDashboardPath,
  routes,
  safeDashboardDestination,
} from "../lib/routes.ts";

test("authenticated tier is scoped to /dashboard", () => {
  assert.equal(isDashboardPath("/dashboard"), true);
  assert.equal(isDashboardPath("/dashboard/tts"), true);
  assert.equal(isDashboardPath("/dashboard/captions/123"), true);
  assert.equal(isDashboardPath("/dashboard/slt"), true);
});

test("guest tool routes are outside the authenticated tier", () => {
  assert.equal(isDashboardPath("/tools/text-to-speech"), false);
  assert.equal(isDashboardPath("/captions"), false);
  assert.equal(isDashboardPath("/captions/audio"), false);
  assert.equal(isDashboardPath("/captions/123"), false);
});

test("post-login destinations stay inside the dashboard tier", () => {
  assert.equal(safeDashboardDestination("/dashboard/tts"), "/dashboard/tts");
  assert.equal(
    safeDashboardDestination("/dashboard/captions?page=2"),
    "/dashboard/captions?page=2",
  );
  assert.equal(safeDashboardDestination("//evil.example"), routes.dashboard);
  assert.equal(safeDashboardDestination("/tools/translation"), routes.dashboard);
  assert.equal(safeDashboardDestination(null), routes.dashboard);
});

test("guest routes map to corresponding dashboard routes", () => {
  assert.equal(
    getDashboardRouteForGuestPath("/tools/translation"),
    routes.dashboardTranslation,
  );
  assert.equal(
    getDashboardRouteForGuestPath("/tools/text-to-speech"),
    routes.dashboardTts,
  );
  assert.equal(
    getDashboardRouteForGuestPath("/tools/speech-to-text"),
    routes.dashboardStt,
  );
  assert.equal(
    getDashboardRouteForGuestPath("/captions"),
    routes.dashboardCaptions,
  );
  assert.equal(
    getDashboardRouteForGuestPath("/captions/audio"),
    routes.dashboardCaptions,
  );
  assert.equal(
    guestToolToDashboard["translation"],
    routes.dashboardTranslation,
  );
  assert.equal(
    guestToolToDashboard["text-to-speech"],
    routes.dashboardTts,
  );
  assert.equal(
    guestToolToDashboard["speech-to-text"],
    routes.dashboardStt,
  );
});

test("apiErrorMessage parses array detail from DRF validation error", () => {
  const payload = { detail: ["Email or password is incorrect."] };
  assert.equal(apiErrorMessage(payload, 400), "Email or password is incorrect.");
});

test("apiErrorMessage parses string detail", () => {
  const payload = { detail: "Authentication credentials were not provided." };
  assert.equal(
    apiErrorMessage(payload, 401),
    "Authentication credentials were not provided.",
  );
});

test("apiErrorMessage parses field errors", () => {
  const payload = { email: ["Enter a valid email address."] };
  assert.equal(apiErrorMessage(payload, 400), "email: Enter a valid email address.");
});
