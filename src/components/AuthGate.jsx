import React, { useState } from "react";
import { Mail, Lock, ArrowLeft } from "lucide-react";
import { supabase } from "../lib/supabaseClient.js";
import Spinner from "./Spinner.jsx";

export default function AuthGate({ onAuthenticated, onBack }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupDone, setSignupDone] = useState(false);

  const inputWrap =
    "flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 transition focus-within:border-brand-500";

  const submit = async () => {
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Enter both an email and a password.");
      return;
    }

    setLoading(true);

    if (mode === "login") {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (signInError) {
        setError(signInError.message);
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
        setError(signUpError.message);
        return;
      }
      setSignupDone(true);
    }
  };

  if (signupDone) {
    return (
      <div className="mx-auto max-w-[420px] px-6 py-24 text-center">
        <h2 className="mb-3 font-display text-2xl font-bold text-brand-900">
          Check your email
        </h2>
        <p className="mb-7 text-sm leading-relaxed text-muted">
          We sent a confirmation link to <strong className="text-brand-900">{email}</strong>.
          Confirm it, then come back here to log in.
        </p>
        <button
          onClick={() => {
            setSignupDone(false);
            setMode("login");
          }}
          className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-800"
        >
          Go to login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[420px] flex-col justify-center px-6 py-16">
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-1.5 self-start border-0 bg-transparent p-0 text-[13px] text-muted hover:text-brand-900"
      >
        <ArrowLeft size={15} />
        Back
      </button>

      <img
        src="/nadhari-logo.jpeg"
        alt="Nadhari logo"
        className="mb-5 h-14 w-14 rounded-full object-cover ring-4 ring-brand-100"
      />

      <h2 className="mb-1.5 font-display text-[28px] font-bold text-brand-900">
        {mode === "login" ? "Log in" : "Create your account"}
      </h2>
      <p className="mb-7 text-sm text-muted">
        {mode === "login"
          ? "Log in to browse and buy from Nadhari."
          : "Sign up to start shopping on Nadhari."}
      </p>

      <div className="flex flex-col gap-3.5">
        <div className={inputWrap}>
          <Mail size={16} color="#5B6B7F" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border-0 bg-transparent text-sm text-brand-900 outline-none"
          />
        </div>

        <div className={inputWrap}>
          <Lock size={16} color="#5B6B7F" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Password"
            className="w-full border-0 bg-transparent text-sm text-brand-900 outline-none"
          />
        </div>

        {error && <p className="text-xs text-[#C0392B]">{error}</p>}

        <button
          onClick={submit}
          disabled={loading}
          className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Spinner size={15} />
              Please wait...
            </>
          ) : mode === "login" ? (
            "Log in"
          ) : (
            "Sign up"
          )}
        </button>

        <button
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
          }}
          className="text-sm text-muted hover:text-brand-700"
        >
          {mode === "login"
            ? "Don't have an account? Sign up"
            : "Already have an account? Log in"}
        </button>
      </div>
    </div>
  );
}