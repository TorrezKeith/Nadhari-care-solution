import React, { useState } from "react";
import { Lock, Mail, KeyRound } from "lucide-react";
import { supabase } from "../lib/supabaseClient.js";
import Spinner from "./Spinner.jsx";

export default function AdminGate({
  adminEmail,
  onUnlock,
  onBack,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputWrap =
    "flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 transition focus-within:border-brand-500";

  const submit = async () => {
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Enter both the admin email and password.");
      return;
    }

    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (signInError) {
      setError("Incorrect email or password.");
      return;
    }

    if (data.user?.email !== adminEmail) {
      await supabase.auth.signOut();
      setError("This account doesn't have admin access.");
      return;
    }

    onUnlock(data.user);
  };

  return (
    <div className="mx-auto max-w-[360px] px-6 py-24 text-center">
      <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
        <Lock size={24} />
      </span>

      <h2 className="mb-1.5 font-display text-xl font-bold text-brand-900">
        Admin access
      </h2>

      <p className="mb-6 text-[13px] text-muted">
        Log in with your admin account to manage inventory.
      </p>

      <div className="flex flex-col gap-3">
        <div className={inputWrap}>
          <Mail size={16} color="#5B6B7F" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin email"
            className="w-full border-0 bg-transparent text-sm text-brand-900 outline-none"
          />
        </div>

        <div className={inputWrap}>
          <KeyRound size={16} color="#5B6B7F" />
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
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-[18px] py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Spinner size={15} />
              Checking...
            </>
          ) : (
            "Log in"
          )}
        </button>

        <button
          onClick={onBack}
          className="border-0 bg-transparent text-[13px] text-muted transition-colors hover:text-brand-900"
        >
          Back to shop
        </button>
      </div>
    </div>
  );
}