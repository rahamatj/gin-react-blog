import { Head } from "@inertiajs/react";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import "../login.css";

type ResetPasswordProps = {
  token?: string;
  error?: string;
  success?: boolean;
  passwordError?: string;
  confirmError?: string;
};

export default function ResetPassword({
  token = "",
  error,
  success = false,
  passwordError,
  confirmError,
}: ResetPasswordProps) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState(
    passwordError ?? "",
  );
  const [confirmationValidation, setConfirmationValidation] = useState(
    confirmError ?? "",
  );

  function validatePassword(value: string) {
    if (!value) return "Password is required.";
    if (value.length < 8) return "Password must be at least 8 characters.";
    return "";
  }

  function validateConfirmation(
    nextPassword: string,
    nextConfirmation: string,
  ) {
    if (!nextConfirmation) return "Confirm your password.";
    if (nextPassword !== nextConfirmation) return "Passwords do not match.";
    return "";
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    const nextPasswordError = validatePassword(password);
    const nextConfirmationError = validateConfirmation(
      password,
      confirmation,
    );

    setPasswordValidation(nextPasswordError);
    setConfirmationValidation(nextConfirmationError);
    if (nextPasswordError || nextConfirmationError) {
      event.preventDefault();
    }
  }

  return (
    <>
      <Head title="Reset password — Northstar" />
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
            <p className="login-kicker">Secure account recovery</p>
            <h1>A fresh password, a fresh start.</h1>
            <p>
              Choose a strong password to return to your Northstar workspace.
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
              <p className="login-kicker login-kicker-dark">New password</p>
              <h2>Reset your password</h2>
              <p>Create a new password with at least 8 characters.</p>
            </div>

            {error && (
              <div className="forgot-password-success reset-password-error" role="alert">
                <span aria-hidden="true">!</span>
                <div>
                  <strong>Reset unavailable</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {success && (
              <div className="forgot-password-success" role="status">
                <span aria-hidden="true">✓</span>
                <div>
                  <strong>Password updated</strong>
                  <p>You can now sign in with your new password.</p>
                </div>
              </div>
            )}

            {!error && !success && (
              <form
                className="login-form"
                action="/reset-password"
                method="post"
                noValidate
                onSubmit={submit}
              >
                <input type="hidden" name="token" value={token} />
                <div className="login-field">
                  <label htmlFor="password">New password</label>
                  <div className="password-input">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      required
                      aria-invalid={Boolean(passwordValidation)}
                      aria-describedby={
                        passwordValidation ? "password-error" : undefined
                      }
                      onChange={(event) => {
                        const nextPassword = event.currentTarget.value;
                        setPassword(nextPassword);
                        setPasswordValidation("");
                        if (confirmation) {
                          setConfirmationValidation(
                            validateConfirmation(nextPassword, confirmation),
                          );
                        }
                      }}
                      onBlur={() =>
                        setPasswordValidation(validatePassword(password))
                      }
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      aria-label={
                        showPassword ? "Hide new password" : "Show new password"
                      }
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((visible) => !visible)}
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" />
                      ) : (
                        <Eye aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {passwordValidation && (
                    <p className="login-field-error" id="password-error">
                      {passwordValidation}
                    </p>
                  )}
                </div>

                <div className="login-field">
                  <label htmlFor="confirmPassword">Confirm password</label>
                  <div className="password-input">
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmation ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmation}
                      required
                      aria-invalid={Boolean(confirmationValidation)}
                      aria-describedby={
                        confirmationValidation
                          ? "confirm-password-error"
                          : undefined
                      }
                      onChange={(event) => {
                        const nextConfirmation = event.currentTarget.value;
                        setConfirmation(nextConfirmation);
                        setConfirmationValidation(
                          nextConfirmation
                            ? validateConfirmation(password, nextConfirmation)
                            : "",
                        );
                      }}
                      onBlur={() =>
                        setConfirmationValidation(
                          validateConfirmation(password, confirmation),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      aria-label={
                        showConfirmation
                          ? "Hide confirmation password"
                          : "Show confirmation password"
                      }
                      aria-pressed={showConfirmation}
                      onClick={() =>
                        setShowConfirmation((visible) => !visible)
                      }
                    >
                      {showConfirmation ? (
                        <EyeOff aria-hidden="true" />
                      ) : (
                        <Eye aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {confirmationValidation && (
                    <p
                      className="login-field-error"
                      id="confirm-password-error"
                    >
                      {confirmationValidation}
                    </p>
                  )}
                </div>

                <button type="submit">Update password</button>
              </form>
            )}

            <p className="login-note">
              <a href="/login">Return to sign in</a>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
