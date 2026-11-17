import React, { useState, useId } from "react";
import { Lock, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { supabase } from "../lib/supabaseClient.js";
import Spinner from "./Spinner.jsx";

export default function ResetPassword({ onDone }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const passwordId = useId();
  const confirmId = useId();

  const inputWrap =
    "flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 transition focus-within:border-brand-500";
  const labelClass = "mb-1.5 block text-[13px] font-medium text-brand-900";
  const inputClass =
    "w-full border-0 bg-transparent text-sm text-brand-900 outline-none placeholder:text-[#8A99AB]";

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Your password needs at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(
        /session/i.test(updateError.message)
          ? "This reset link has expired. Please request a new one."
          : updateError.message
      );
      return;
    }
    setDone(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-[420px] rounded-3xl border border-line bg-white p-9 shadow-[0_2px_12px_rgba(11,37,69,0.04)]">
        {done ? (
          <div className="text-center">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-leaf-100 text-leaf-600">
              <CheckCircle2 size={30} />
            </span>
            <h2 className="mb-3 font-display text-2xl font-bold text-brand-900">
              Password updated
            </h2>
            <p className="mb-7 text-sm leading-relaxed text-muted">
              Your password has been changed. You're now logged in.
            </p>
            <button
              onClick={onDone}
              className="rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800"
            >
              Continue to shop
            </button>
          </div>
        ) : (
          <>
            <h2 className="mb-1.5 font-display text-[28px] font-bold text-brand-900">
              Set a new password
            </h2>
            <p className="mb-7 text-sm text-muted">
              Choose a new password for your Nadhari account.
            </p>

            <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
              <div>
                <label htmlFor={passwordId} className={labelClass}>
                  New password
                </label>
                <div className={inputWrap}>
                  <Lock size={16} color="#5B6B7F" />
                  <input
                    id={passwordId}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className={inputClass}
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

              <div>
                <label htmlFor={confirmId} className={labelClass}>
                  Confirm new password
                </label>
                <div className={inputWrap}>
                  <Lock size={16} color="#5B6B7F" />
                  <input
                    id={confirmId}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Type it again"
                    className={inputClass}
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
                    Saving...
                  </>
                ) : (
                  "Update password"
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}