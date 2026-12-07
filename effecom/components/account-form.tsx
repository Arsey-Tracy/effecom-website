"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import { safeDashboardDestination } from "@/lib/routes";
import { siteContent } from "@/lib/site-content";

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

  const asidePoints = isRegister
    ? [
        "Save your translation and text-to-speech activity",
        "Use video captions with your account",
        "Speech-to-text, translation and text-to-speech still work as a guest",
      ]
    : [
        "Review your recent translation and text-to-speech activity",
        "Use video captions with your account",
        "Guest tools stay available whenever you need them",
      ];

  return (
    <section className="lp-auth">
      <aside className="lp-auth-aside" aria-label="About EFFECOM accounts">
        <div>
          <p className="lp-kicker">{siteContent.brand.name}</p>
          <h2>
            {isRegister
              ? "Keep your communication in one place."
              : "Pick up where you left off."}
          </h2>
          <ul className="lp-auth-points">
            {asidePoints.map((point) => (
              <li key={point}>
                <span aria-hidden="true">
                  <Check className="size-4" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="lp-auth-statement">{siteContent.brand.statement}</p>
      </aside>

      <div className="lp-auth-main">
        <p className="lp-kicker">EFFECOM ACCOUNT</p>
        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="lp-auth-intro">
          {isRegister
            ? "Save your translation and text-to-speech activity in one place."
            : "Sign in to see your recent communication tool activity."}
        </p>
        <form
          className={`lp-form ${isRegister ? "" : "lp-form-single"}`}
          onSubmit={submit}
        >
          {isRegister && (
            <label className="lp-field">
              <span className="lp-field-label">First name</span>
              <input
                id="account-first-name"
                className="lp-input"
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
                <span id="account-first-name-error" className="lp-field-error">
                  {fieldErrors.firstName}
                </span>
              )}
            </label>
          )}
          <label className="lp-field">
            <span className="lp-field-label">Email</span>
            <input
              id="account-email"
              className="lp-input"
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
              <span id="account-email-error" className="lp-field-error">
                {fieldErrors.email}
              </span>
            )}
          </label>
          <label className="lp-field">
            <span className="lp-field-label">Password</span>
            <span className="lp-password-wrap">
              <input
                id="account-password"
                className="lp-input"
                autoComplete={isRegister ? "new-password" : "current-password"}
                type={showPassword ? "text" : "password"}
                minLength={isRegister ? 8 : undefined}
                required
                disabled={loading}
                aria-invalid={fieldErrors.password ? true : undefined}
                aria-describedby={
                  fieldErrors.password
                    ? "account-password-error"
                    : isRegister
                      ? "account-password-hint"
                      : undefined
                }
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFieldErrors((e) => ({ ...e, password: "", confirmPassword: "" }));
                }}
              />
              <button
                className="lp-password-toggle"
                type="button"
                disabled={loading}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
            {fieldErrors.password ? (
              <span id="account-password-error" className="lp-field-error">
                {fieldErrors.password}
              </span>
            ) : (
              isRegister && (
                <span id="account-password-hint" className="lp-field-hint">
                  Use at least 8 characters.
                </span>
              )
            )}
          </label>
          {isRegister && (
            <label className="lp-field">
              <span className="lp-field-label">Confirm password</span>
              <input
                id="account-confirm-password"
                className="lp-input"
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
                <span id="account-confirm-password-error" className="lp-field-error">
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </label>
          )}
          {error && (
            <p className="lp-form-alert" role="alert">
              {error}
            </p>
          )}
          <button
            className="lp-btn lp-btn-primary lp-form-submit"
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
        <p className="lp-auth-switch">
          {isRegister ? "Already have an account?" : "New to EFFECOM?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
