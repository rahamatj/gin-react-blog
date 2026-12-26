import { Head } from "@inertiajs/react";
import { useState, type FormEvent } from "react";
import "../login.css";

type ForgotPasswordProps = {
  email?: string;
  error?: string;
  sent?: boolean;
};

export default function ForgotPassword({
  email: submittedEmail = "",
  error: serverError,
  sent: serverSent = false,
}: ForgotPasswordProps) {
  const [email, setEmail] = useState(submittedEmail);
  const [error, setError] = useState(serverError ?? "");
  const sent = serverSent;

  function submit(event: FormEvent<HTMLFormElement>) {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      event.preventDefault();
      setError("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      event.preventDefault();
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    setError("");
  }

  return (
    <>
      <Head title="Forgot password — Northstar" />
      <main className="login-page">
        <section className="login-story" aria-label="Northstar">
          <a className="login-brand" href="/" aria-label="Northstar home">
            <span className="login-brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            northstar
          </a>

          <div className="login-story-copy">
            <p className="login-kicker">Account recovery</p>
            <h1>Let&apos;s get you back to your stories.</h1>
            <p>
              A quiet reset is all it takes. Enter your email and we&apos;ll
              guide you back into your workspace.
            </p>
          </div>

          <div className="login-orbit login-orbit-one" aria-hidden="true" />
          <div className="login-orbit login-orbit-two" aria-hidden="true" />
          <p className="login-story-footer">A journal for curious minds.</p>
        </section>

        <section className="login-panel">
          <div className="login-card">
            <a className="login-back-link" href="/login">
              <span aria-hidden="true">←</span> Back to login
            </a>

            <div className="login-heading forgot-password-heading">
              <p className="login-kicker login-kicker-dark">Forgot password</p>
              <h2>Reset your password</h2>
              <p>
                Enter the email address connected to your account. We&apos;ll
                send instructions to reset your password.
              </p>
            </div>

            {sent ? (
              <div className="forgot-password-success" role="status">
                <span aria-hidden="true">✓</span>
                <div>
                  <strong>Check your inbox</strong>
                  <p>
                    If an account exists for <b>{email.trim()}</b>, reset
                    instructions are on their way.
                  </p>
                </div>
              </div>
            ) : (
              <form
                className="login-form"
                action="/forgot-password"
                method="post"
                noValidate
                onSubmit={submit}
              >
                <div className="login-field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    required
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "email-error" : undefined}
                    onChange={(event) => {
                      setEmail(event.currentTarget.value);
                      if (error) setError("");
                    }}
                  />
                  {error && (
                    <p className="login-field-error" id="email-error">
                      {error}
                    </p>
                  )}
                </div>

                <button type="submit">Send reset instructions</button>
              </form>
            )}

            <p className="login-note">
              Remembered your password? <a href="/login">Sign in</a>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
