import React, { useState } from "react";
import { Lock, Mail, KeyRound } from "lucide-react";
import { supabase } from "../lib/supabaseClient.js";

export default function AdminGate({
  onUnlock,
  onBack,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputWrap =
    "flex items-center gap-2.5 rounded-md border border-[#C9D8DE] bg-white px-3.5 py-3 transition focus-within:border-[#1D4E89]";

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

    onUnlock(data.user);
  };

  return (
    <div className="mx-auto max-w-[360px] px-6 py-24 text-center">
      <Lock size={26} color="#5A6B7A" className="mx-auto mb-4" />

      <h2 className="mb-1.5 font-serif text-xl font-semibold text-[#10223B]">
        Admin access
      </h2>

      <p className="mb-6 text-[13px] text-[#5A6B7A]">
        Log in with your admin account to manage inventory.
      </p>

      <div className="flex flex-col gap-3">
        <div className={inputWrap}>
          <Mail size={16} color="#5A6B7A" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin email"
            className="w-full border-0 bg-transparent text-sm text-[#10223B] outline-none"
          />
        </div>

        <div className={inputWrap}>
          <KeyRound size={16} color="#5A6B7A" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Password"
            className="w-full border-0 bg-transparent text-sm text-[#10223B] outline-none"
          />
        </div>

        {error && <p className="text-xs text-[#C0392B]">{error}</p>}

        <button
          onClick={submit}
          disabled={loading}
          className="mt-1 w-full rounded-md bg-[#1D4E89] px-[18px] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#173F70] disabled:opacity-60"
        >
          {loading ? "Checking..." : "Log in"}
        </button>

        <button
          onClick={onBack}
          className="border-0 bg-transparent text-[13px] text-[#5A6B7A] transition-colors hover:text-[#10223B]"
        >
          Back to shop
        </button>
      </div>
    </div>
  );
}