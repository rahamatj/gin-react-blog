import { Head } from "@inertiajs/react";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import "../login.css";

type LoginProps = {
  error?: string;
  emailError?: string;
  passwordError?: string;
};

type FieldErrors = {
  email?: string;
  password?: string;
};

function validateEmail(value: string) {
  if (!value.trim()) return "Email address is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return "Enter a valid email address.";
  }
  return undefined;
}

function validatePassword(value: string) {
  if (!value) return "Password is required.";
  if (value.length < 6) return "Password must be at least 6 characters.";
  return undefined;
}

export default function Login({
  error,
  emailError,
  passwordError,
}: LoginProps) {
  const [showError, setShowError] = useState(Boolean(error));
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({
    email: emailError,
    password: passwordError,
  });

  useEffect(() => {
    if (!error) return;

    setShowError(true);
    const timeout = window.setTimeout(() => setShowError(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [error]);

  function validateField(field: keyof FieldErrors, value: string) {
    const message =
      field === "email" ? validateEmail(value) : validatePassword(value);
    setFieldErrors((current) => ({ ...current, [field]: message }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement)
      .value;
    const errors: FieldErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };

    setFieldErrors(errors);
    if (errors.email || errors.password) {
      event.preventDefault();
      form.querySelector<HTMLInputElement>(
        errors.email ? "#email" : "#password",
      )?.focus();
    }
  }

  return (
    <>
      <Head title="Login — Northstar" />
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
            <p className="login-kicker">Welcome back</p>
            <h1>Good stories start with a thoughtful space.</h1>
            <p>
              Sign in to return to your workspace and keep the ideas moving.
            </p>
          </div>

          <div className="login-orbit login-orbit-one" aria-hidden="true" />
          <div className="login-orbit login-orbit-two" aria-hidden="true" />
          <p className="login-story-footer">A journal for curious minds.</p>
        </section>

        <section className="login-panel">
          <div className="login-card">
            <div className="login-heading">
              <p className="login-kicker login-kicker-dark">Member access</p>
              <h2>Sign in to your account</h2>
              <p>Enter your details below to continue.</p>
            </div>

            <form
              className="login-form"
              action="/login"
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
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "email-error" : undefined
                  }
                  onBlur={(event) =>
                    validateField("email", event.currentTarget.value)
                  }
                />
                {fieldErrors.email && (
                  <p className="login-field-error" id="email-error">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="login-field">
                <div className="login-label-row">
                  <label htmlFor="password">Password</label>
                  <a href="/forgot-password">Forgot password?</a>
                </div>
                <div className="password-input">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? "password-error" : undefined
                    }
                    onBlur={(event) =>
                      validateField("password", event.currentTarget.value)
                    }
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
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
                {fieldErrors.password && (
                  <p className="login-field-error" id="password-error">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <button type="submit">Sign in</button>
            </form>

            {showError && error && (
              <div className="login-toast" role="alert">
                <span aria-hidden="true">!</span>
                <p>{error}</p>
              </div>
            )}

            <p className="login-note">
              Protected by secure, encrypted authentication.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
