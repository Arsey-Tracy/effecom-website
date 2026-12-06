"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import { safeDashboardDestination } from "@/lib/routes";

type AccountFormProps = {
  mode: "login" | "register";
};

export function AccountForm({ mode }: AccountFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

  function validate() {
    const errors: Record<string, string> = {};
    if (!email.trim()) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    else if (isRegister && password.length < 8)
      errors.password = "Password must be at least 8 characters.";
    if (
      isRegister &&
      confirmPassword &&
      confirmPassword !== password
    )
      errors.confirmPassword = "Passwords do not match.";
    if (isRegister && !confirmPassword)
      errors.confirmPassword = "Confirm your password.";
    if (isRegister && !firstName.trim())
      errors.firstName = "First name is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await apiRequest(
        isRegister ? "/api/v1/auth/register/" : "/api/v1/auth/login/",
        {
          method: "POST",
          body: JSON.stringify(
            isRegister
              ? {
                  email: email.trim(),
                  first_name: firstName.trim(),
                  password,
                  confirm_password: confirmPassword,
                }
              : { email: email.trim(), password },
          ),
        },
      );
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(safeDashboardDestination(next));
      router.refresh();
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We could not complete your request.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="account-panel">
      <p className="landing-kicker">EFFECOM ACCOUNT</p>
      <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
      <p className="account-panel-intro">
        {isRegister
          ? "Save your translation and text-to-speech activity in one place."
          : "Sign in to see your recent communication tool activity."}
      </p>
      <form className="account-form" onSubmit={submit}>
        {isRegister && (
          <label>
            First name
            <input
              id="account-first-name"
              autoComplete="given-name"
              maxLength={150}
              required
              disabled={loading}
              aria-invalid={fieldErrors.firstName ? true : undefined}
              aria-describedby={
                fieldErrors.firstName ? "account-first-name-error" : undefined
              }
              value={firstName}
              onChange={(event) => {
                setFirstName(event.target.value);
                setFieldErrors((e) => ({ ...e, firstName: "" }));
              }}
            />
            {fieldErrors.firstName && (
              <span id="account-first-name-error" className="tool-error">
                {fieldErrors.firstName}
              </span>
            )}
          </label>
        )}
        <label>
          Email
          <input
            id="account-email"
            autoComplete="email"
            type="email"
            required
            disabled={loading}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={
              fieldErrors.email ? "account-email-error" : undefined
            }
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setFieldErrors((e) => ({ ...e, email: "" }));
            }}
          />
          {fieldErrors.email && (
            <span id="account-email-error" className="tool-error">
              {fieldErrors.email}
            </span>
          )}
        </label>
        <label>
          Password
          <span className="account-password-wrap">
            <input
              id="account-password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              type={showPassword ? "text" : "password"}
              minLength={isRegister ? 8 : undefined}
              required
              disabled={loading}
              aria-invalid={fieldErrors.password ? true : undefined}
              aria-describedby={
                fieldErrors.password ? "account-password-error" : undefined
              }
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFieldErrors((e) => ({ ...e, password: "", confirmPassword: "" }));
              }}
            />
            <button
              className="account-password-toggle"
              type="button"
              disabled={loading}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </span>
          {fieldErrors.password && (
            <span id="account-password-error" className="tool-error">
              {fieldErrors.password}
            </span>
          )}
        </label>
        {isRegister && (
          <label>
            Confirm password
            <input
              id="account-confirm-password"
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              minLength={8}
              required
              disabled={loading}
              aria-invalid={fieldErrors.confirmPassword ? true : undefined}
              aria-describedby={
                fieldErrors.confirmPassword
                  ? "account-confirm-password-error"
                  : undefined
              }
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setFieldErrors((e) => ({ ...e, confirmPassword: "" }));
              }}
            />
            {fieldErrors.confirmPassword && (
              <span id="account-confirm-password-error" className="tool-error">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </label>
        )}
        {error && (
          <p className="tool-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="landing-button landing-button-primary tool-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>{isRegister ? "Creating account…" : "Signing in…"}</span>
            </span>
          ) : isRegister ? (
            "Create account"
          ) : (
            "Sign in"
          )}
        </button>
      </form>
      <p className="account-switch">
        {isRegister ? "Already have an account?" : "New to EFFECOM?"}{" "}
        <Link href={isRegister ? "/login" : "/register"}>
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
