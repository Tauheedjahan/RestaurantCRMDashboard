import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Brand, Icon } from "../components";
import { DEMO_CREDENTIALS, useAppState } from "../store";

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const {
    authUser,
    authLoading,
    supabaseReady,
    localSignedIn,
    signInLocal,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
  } = useAppState();

  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!authLoading && (authUser || (!supabaseReady && localSignedIn))) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim()) return;

    if (!supabaseReady) {
      if (mode === "signin") {
        const matchesEmail =
          email.trim().toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase();
        const matchesPassword = password === DEMO_CREDENTIALS.password;
        if (!matchesEmail || !matchesPassword) {
          setErrorMsg(
            `Invalid email or password. Use ${DEMO_CREDENTIALS.email} and ${DEMO_CREDENTIALS.password} for demo login.`
          );
          return;
        }
        signInLocal(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.name);
        navigate("/");
        return;
      }
      if (mode === "signup") {
        setInfoMsg(
          `Account signup requires Supabase Auth (not connected yet). Please sign in using demo credentials: ${DEMO_CREDENTIALS.email} / ${DEMO_CREDENTIALS.password}.`
        );
        setMode("signin");
        return;
      }
      setInfoMsg(
        `Password reset requires Supabase Auth. For demo access, sign in with ${DEMO_CREDENTIALS.email} / ${DEMO_CREDENTIALS.password}.`
      );
      return;
    }

    setBusy(true);
    try {
      if (mode === "signin") {
        const res = await signInWithEmail(email.trim(), password);
        if (res.error) {
          setErrorMsg(res.error);
        } else {
          navigate("/");
        }
      } else if (mode === "signup") {
        if (password.length < 6) {
          setErrorMsg("Password must be at least 6 characters.");
          return;
        }
        const res = await signUpWithEmail(name.trim(), email.trim(), password);
        if (res.error) {
          setErrorMsg(res.error);
        } else if (res.needsConfirmation) {
          setInfoMsg(
            `Confirmation link sent to ${email.trim()}. Please verify your email, then sign in.`
          );
          setMode("signin");
        } else {
          navigate("/onboarding");
        }
      } else {
        const res = await sendPasswordReset(email.trim());
        if (res.error) {
          setErrorMsg(res.error);
        } else {
          setInfoMsg(`Password reset link sent to ${email.trim()}. Check your inbox.`);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!supabaseReady) {
      setInfoMsg(
        "Google login is planned for a future update. Connect Supabase & Google OAuth in .env to enable it, or use the demo credentials above to sign in now."
      );
      return;
    }
    setBusy(true);
    const res = await signInWithGoogle();
    if (res.error) {
      setErrorMsg(res.error);
      setBusy(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <Brand />
        <div className="auth-product-showcase">
          <img
            className="auth-hero-img"
            src="/brand/login-hero.svg"
            alt="ReDish Restaurant CRM workspace preview"
          />
        </div>
        <div className="auth-quote">
          <span className="quote-mark">“</span>
          <h1>Running a restaurant should feel less chaotic.</h1>
          <p>
            ReDish brings every guest, order, reservation, and insight together—so you can focus
            on remarkable hospitality.
          </p>
          <div className="quote-author">
            <div className="avatar">RS</div>
            <div>
              <strong>Riya Sharma</strong>
              <span>Founder, The Courtyard Kitchen</span>
            </div>
          </div>
        </div>
        <div className="visual-orb orb-one"></div>
        <div className="visual-orb orb-two"></div>
      </div>

      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="mobile-auth-brand">
            <Brand />
          </div>

          <span className="eyebrow">
            {mode === "signin"
              ? "Welcome back"
              : mode === "signup"
                ? "Create account"
                : "Account recovery"}
          </span>
          <h2>
            {mode === "signin"
              ? "Sign in to ReDish"
              : mode === "signup"
                ? "Start with your email"
                : "Reset your password"}
          </h2>
          <p>
            {mode === "signin"
              ? "Manage your restaurant and stay close to every customer."
              : mode === "signup"
                ? "Create your restaurant CRM account secured with Supabase Auth."
                : "Enter your account email and we’ll send a reset link."}
          </p>

          {errorMsg && <div className="auth-banner error">{errorMsg}</div>}
          {infoMsg && <div className="auth-banner info">{infoMsg}</div>}

          {!supabaseReady && mode === "signin" && (
            <div className="demo-creds-box">
              <div className="demo-creds-head">
                <span>Demo Login Credentials</span>
                <button
                  type="button"
                  className="demo-fill-btn"
                  onClick={fillDemoCredentials}
                >
                  Auto-fill
                </button>
              </div>
              <div className="demo-creds-rows">
                <div>
                  <small>ID:</small> <code>{DEMO_CREDENTIALS.email}</code>
                </div>
                <div>
                  <small>Password:</small> <code>{DEMO_CREDENTIALS.password}</code>
                </div>
              </div>
            </div>
          )}

          {mode === "signup" && (
            <label>
              Full name
              <div className="auth-input-wrap">
                <Icon name="user" size={16} />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="xyz"
                />
              </div>
            </label>
          )}

          <label>
            Email address
            <div className="auth-input-wrap">
              <Icon name="mail" size={16} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEMO_CREDENTIALS.email}
              />
            </div>
          </label>

          {mode !== "forgot" && (
            <label>
              <span>
                Password{" "}
                {mode === "signin" && (
                  <button
                    type="button"
                    className="text-link inline-btn"
                    onClick={() => {
                      setMode("forgot");
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </span>
              <div className="auth-input-wrap">
                <Icon name="lock" size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
                </button>
              </div>
            </label>
          )}

          <button type="submit" disabled={busy} className="button primary full large-button">
            {busy
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in to your workspace"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}{" "}
            <Icon name="arrow" />
          </button>

          {mode !== "forgot" && (
            <>
              <div className="divider">
                <span>or continue with</span>
              </div>
              <button
                type="button"
                disabled={busy}
                className="button secondary full large-button google-btn"
                onClick={handleGoogle}
              >
                <GoogleLogo />
                <span>Continue with Google</span>
                {!supabaseReady && <span className="coming-soon-pill">Soon</span>}
              </button>
            </>
          )}

          <small>
            {mode === "signin" ? (
              <>
                New to ReDish?{" "}
                <button
                  type="button"
                  className="text-link inline-btn"
                  onClick={() => {
                    setMode("signup");
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                >
                  Create your restaurant account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="text-link inline-btn"
                  onClick={() => {
                    setMode("signin");
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                >
                  Sign in with email
                </button>
              </>
            )}
          </small>
        </form>
      </div>
    </div>
  );
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { profile, updateProfile, showToast } = useAppState();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: profile.name,
    type: profile.type,
    locationsCount: "2–5 locations",
    address: profile.address,
    city: profile.city,
    pin: profile.pin,
    cuisine: profile.cuisine,
    openTime: profile.openTime,
    closeTime: profile.closeTime,
    channels: ["Dine-in", "Delivery", "Takeaway"],
  });

  const toggleChannel = (ch: string) => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.includes(ch)
        ? prev.channels.filter((x) => x !== ch)
        : [...prev.channels, ch],
    }));
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      updateProfile({
        name: form.name.trim() || profile.name,
        type: form.type,
        address: form.address,
        city: form.city,
        pin: form.pin,
        cuisine: form.cuisine,
        openTime: form.openTime,
        closeTime: form.closeTime,
      });
      showToast("Workspace setup complete!");
      navigate("/");
    }
  };

  return (
    <div className="onboard-page">
      <header>
        <Brand />
        <span>Step {step} of 3</span>
        <Link to="/">Skip to dashboard</Link>
      </header>
      <main>
        <div className="progress">
          <i className={step >= 1 ? "done" : ""}></i>
          <i className={step >= 2 ? "done" : ""}></i>
          <i className={step >= 3 ? "done" : ""}></i>
        </div>
        <span className="eyebrow">
          {step === 1
            ? "Let’s get started"
            : step === 2
              ? "Operations & hours"
              : "Final touch"}
        </span>
        <h1>
          {step === 1
            ? "Tell us about your restaurant"
            : step === 2
              ? "How do you serve guests?"
              : "Your workspace is ready"}
        </h1>
        <p>We’ll use these details to personalize your ReDish workspace.</p>

        <form onSubmit={handleNext}>
          {step === 1 && (
            <>
              <label>
                Restaurant name
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Saffron Plate"
                />
              </label>
              <div className="form-row">
                <label>
                  Restaurant type
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option>Casual dining</option>
                    <option>Fine dining</option>
                    <option>Café</option>
                    <option>Cloud kitchen</option>
                  </select>
                </label>
                <label>
                  Number of locations
                  <select
                    value={form.locationsCount}
                    onChange={(e) => setForm({ ...form, locationsCount: e.target.value })}
                  >
                    <option>1 location</option>
                    <option>2–5 locations</option>
                    <option>6+ locations</option>
                  </select>
                </label>
              </div>
              <label>
                Restaurant address
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street address"
                />
              </label>
              <div className="form-row">
                <label>
                  City
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Bengaluru"
                  />
                </label>
                <label>
                  PIN code
                  <input
                    value={form.pin}
                    onChange={(e) => setForm({ ...form, pin: e.target.value })}
                    placeholder="560038"
                  />
                </label>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <label>
                Primary cuisine
                <input
                  value={form.cuisine}
                  onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
                  placeholder="Modern Indian & Mughlai"
                />
              </label>
              <div className="form-row">
                <label>
                  Opening time
                  <input
                    type="time"
                    value={form.openTime}
                    onChange={(e) => setForm({ ...form, openTime: e.target.value })}
                  />
                </label>
                <label>
                  Closing time
                  <input
                    type="time"
                    value={form.closeTime}
                    onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
                  />
                </label>
              </div>
              <div className="channel-pills-wrap">
                <span className="picker-label">Active order channels</span>
                <div className="channel-pills">
                  {["Dine-in", "Delivery", "Takeaway", "Catering"].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      className={`button ${form.channels.includes(ch) ? "primary" : "secondary"}`}
                      onClick={() => toggleChannel(ch)}
                    >
                      {form.channels.includes(ch) && <Icon name="check" size={14} />}
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="onboard-summary">
              <div className="detail-grid">
                <div>
                  <span>Venue name</span>
                  <strong>{form.name}</strong>
                </div>
                <div>
                  <span>Concept</span>
                  <strong>{form.type}</strong>
                </div>
                <div>
                  <span>Location</span>
                  <strong>
                    {form.city} – {form.pin}
                  </strong>
                </div>
                <div>
                  <span>Hours</span>
                  <strong>
                    {form.openTime} – {form.closeTime}
                  </strong>
                </div>
                <div className="span-2">
                  <span>Channels enabled</span>
                  <strong>{form.channels.join(", ") || "Dine-in"}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="onboard-actions">
            {step > 1 && (
              <button
                type="button"
                className="button secondary large-button"
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </button>
            )}
            <button type="submit" className="button primary full large-button">
              {step < 3 ? "Continue" : "Launch ReDish workspace"} <Icon name="arrow" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="not-found">
      <Brand />
      <h1>404</h1>
      <p>This page isn’t on today’s menu.</p>
      <Link to="/" className="button primary">
        Return to dashboard
      </Link>
    </div>
  );
}
