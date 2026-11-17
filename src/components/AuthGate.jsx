import React, { useState, useId } from "react";
import {
  Mail,
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
  MailCheck,
  ShieldCheck,
  Receipt,
  MessageCircle,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient.js";
import Spinner from "./Spinner.jsx";
import Arcs from "./Arcs.jsx";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Checked before listing",
    text: "Know the condition of every item before you order.",
  },
  {
    icon: Receipt,
    title: "Your orders in one place",
    text: "Every order is saved to your profile.",
  },
  {
    icon: MessageCircle,
    title: "Confirm on WhatsApp",
    text: "Send your order straight to our team.",
  },
];

function friendlyError(message) {
  if (/invalid login credentials/i.test(message)) {
    return "That email or password isn't right. Please try again.";
  }
  if (/already (been )?registered/i.test(message)) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (/email not confirmed/i.test(message)) {
    return "Please confirm your email first. Check your inbox for the link.";
  }
  return message;
}

export default function AuthGate({ onAuthenticated, onBack }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupDone, setSignupDone] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const emailId = useId();
  const passwordId = useId();
  const isLogin = mode === "login";

  const inputWrap =
    "flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 transition focus-within:border-brand-500";
  const labelClass = "mb-1.5 block text-[13px] font-medium text-brand-900";

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setShowPassword(false);
    setResetSent(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Enter both an email and a password.");
      return;
    }
    if (!isLogin && password.length < 6) {
      setError("Your password needs at least 6 characters.");
      return;
    }

    setLoading(true);

    if (isLogin) {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (signInError) {
        setError(friendlyError(signInError.message));
        return;
      }
      onAuthenticated();
    } else {
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (signUpError) {
        setError(friendlyError(signUpError.message));
        return;
      }
      setSignupDone(true);
    }
  };

  const sendReset = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Enter the email you signed up with.");
      return;
    }

    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: window.location.origin }
    );
    setLoading(false);

    if (resetError) {
      setError(friendlyError(resetError.message));
      return;
    }
    setResetSent(true);
  };

  if (signupDone) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 py-16">
        <div className="w-full max-w-[420px] rounded-3xl border border-line bg-white p-9 text-center shadow-[0_2px_12px_rgba(11,37,69,0.04)]">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-leaf-100 text-leaf-600">
            <MailCheck size={30} />
          </span>
          <h2 className="mb-3 font-display text-2xl font-bold text-brand-900">
            Check your email
          </h2>
          <p className="mb-7 text-sm leading-relaxed text-muted">
            We sent a confirmation link to{" "}
            <strong className="text-brand-900">{email}</strong>. Confirm it, then
            come back here to log in.
          </p>
          <button
            onClick={() => {
              setSignupDone(false);
              setMode("login");
              setPassword("");
            }}
            className="rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      {/* Brand panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-[#0B2545] px-6 py-7 text-white sm:px-10 lg:px-14 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(70% 50% at 0% 0%, rgba(44,146,208,0.35) 0%, transparent 70%), radial-gradient(50% 40% at 100% 100%, rgba(140,197,56,0.18) 0%, transparent 70%)",
          }}
        />
        <Arcs className="pointer-events-none absolute -bottom-24 -right-24 hidden w-[420px] max-w-none opacity-25 lg:block" />

        <div className="relative z-10">
          <button
            onClick={onBack}
            className="mb-6 flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] text-white/70 hover:text-white lg:mb-12"
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <div className="flex items-center gap-3">
            <img
              src="/nadhari-logo.jpeg"
              alt="Nadhari logo"
              className="h-12 w-12 rounded-full border-2 border-white/90 object-cover"
            />
            <span className="font-display text-2xl font-bold tracking-tight">Nadhari</span>
          </div>
        </div>

        <div className="relative z-10 hidden lg:block">
          <h1 className="font-display text-[44px] font-bold leading-[1.08]">
            Medical supplies you can <span className="text-leaf-500">trust</span>.
          </h1>

          <ul className="mt-10 space-y-5">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-leaf-500/15 text-leaf-500">
                  <Icon size={19} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-0.5 text-[13px] leading-5 text-white/65">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 hidden text-xs text-white/45 lg:block">
          Nadhari · Medical equipment &amp; supplies, Kenya
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-[420px]">
          {mode === "forgot" ? (
            resetSent ? (
              <div className="text-center">
                <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-leaf-100 text-leaf-600">
                  <MailCheck size={30} />
                </span>
                <h2 className="mb-3 font-display text-2xl font-bold text-brand-900">
                  Check your email
                </h2>
                <p className="mb-7 text-sm leading-relaxed text-muted">
                  If an account exists for{" "}
                  <strong className="text-brand-900">{email}</strong>, we sent a
                  link to reset your password. It may take a minute to arrive, so
                  check your spam folder too.
                </p>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800"
                >
                  Back to log in
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="mb-6 flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] text-muted hover:text-brand-900"
                >
                  <ArrowLeft size={15} />
                  Back to log in
                </button>

                <h2 className="mb-1.5 font-display text-[28px] font-bold text-brand-900">
                  Forgot your password?
                </h2>
                <p className="mb-7 text-sm text-muted">
                  Enter your email and we'll send you a link to set a new one.
                </p>

                <form onSubmit={sendReset} className="flex flex-col gap-4" noValidate>
                  <div>
                    <label htmlFor={emailId} className={labelClass}>
                      Email
                    </label>
                    <div className={inputWrap}>
                      <Mail size={16} color="#5B6B7F" />
                      <input
                        id={emailId}
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border-0 bg-transparent text-sm text-brand-900 outline-none placeholder:text-[#8A99AB]"
                      />
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border border-[#C0392B]/30 bg-[#C0392B]/10 px-3.5 py-2.5 text-[13px] leading-5 text-[#C0392B]"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(28,90,167,0.25)] hover:bg-brand-800 disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Spinner size={15} />
                        Sending...
                      </>
                    ) : (
                      "Send reset link"
                    )}
                  </button>
                </form>
              </>
            )
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Log in or sign up"
                className="mb-7 grid grid-cols-2 rounded-xl bg-brand-100 p-1"
              >
                {[
                  { id: "login", label: "Log in" },
                  { id: "signup", label: "Sign up" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={mode === tab.id}
                    onClick={() => switchMode(tab.id)}
                    className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${
                      mode === tab.id
                        ? "bg-white text-brand-900 shadow-[0_1px_4px_rgba(11,37,69,0.12)]"
                        : "text-muted hover:text-brand-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <h2 className="mb-1.5 font-display text-[28px] font-bold text-brand-900">
                {isLogin ? "Welcome back" : "Create your account"}
              </h2>
              <p className="mb-7 text-sm text-muted">
                {isLogin
                  ? "Log in to browse the shop and track your orders."
                  : "It only takes a moment. Then you can order and track everything in one place."}
              </p>

              <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
                <div>
                  <label htmlFor={emailId} className={labelClass}>
                    Email
                  </label>
                  <div className={inputWrap}>
                    <Mail size={16} color="#5B6B7F" />
                    <input
                      id={emailId}
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border-0 bg-transparent text-sm text-brand-900 outline-none placeholder:text-[#8A99AB]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor={passwordId} className={labelClass}>
                    Password
                  </label>
                  <div className={inputWrap}>
                    <Lock size={16} color="#5B6B7F" />
                    <input
                      id={passwordId}
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete={isLogin ? "current-password" : "new-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isLogin ? "Your password" : "At least 6 characters"}
                      className="w-full border-0 bg-transparent text-sm text-brand-900 outline-none placeholder:text-[#8A99AB]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="shrink-0 rounded-md p-1 text-muted hover:text-brand-900"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="-mt-2 text-right">
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="border-0 bg-transparent p-0 text-[13px] font-medium text-brand-700 hover:text-brand-800 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#C0392B]/30 bg-[#C0392B]/10 px-3.5 py-2.5 text-[13px] leading-5 text-[#C0392B]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(28,90,167,0.25)] hover:bg-brand-800 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Spinner size={15} />
                      Please wait...
                    </>
                  ) : isLogin ? (
                    "Log in"
                  ) : (
                    "Create account"
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}