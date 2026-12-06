import assert from "node:assert/strict";
import { test } from "node:test";
import { apiErrorMessage } from "../lib/api-errors.ts";

test("apiErrorMessage parses array detail from DRF validation error", () => {
  const payload = { detail: ["Email or password is incorrect."] };
  assert.equal(apiErrorMessage(payload, 400), "Email or password is incorrect.");
});
