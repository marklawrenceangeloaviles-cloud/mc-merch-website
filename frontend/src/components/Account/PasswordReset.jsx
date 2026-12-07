import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { API_URL } from "../../context/ProductContext";

async function postJson(path, values) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "We could not complete that request.");
  return result;
}

export default function PasswordReset() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isReset = Boolean(token);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (isReset) {
        if (password !== confirmPassword) throw new Error("The passwords do not match.");
        await postJson("/api/auth/reset-password", { token, password });
        setMessage("Your password has been changed. You can now sign in with your new password.");
        setPassword("");
        setConfirmPassword("");
      } else {
        const result = await postJson("/api/auth/forgot-password", { email });
        setMessage(result.message);
      }
    } catch (requestError) {
      setError(requestError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const passwordField = (id, label, value, setValue, visible, setVisible, autoComplete) => (
    <div className="block text-sm"><label htmlFor={id}>{label}</label><span className="relative mt-1 block"><input id={id} required type={visible ? "text" : "password"} minLength={8} maxLength={128} autoComplete={autoComplete} value={value} onChange={(event) => setValue(event.target.value)} className="w-full rounded border border-white/20 bg-[#171717] px-4 py-3 pr-12 text-white focus:border-green-400 focus:outline-none" /><button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={visible} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-300 hover:text-green-300"><span aria-hidden="true">{visible ? <FaEyeSlash /> : <FaEye />}</span></button></span></div>
  );

  return <main className="min-h-[70vh] bg-[#171717] px-5 py-16 text-white">
    <div className="mx-auto max-w-xl rounded-xl border border-green-900 bg-black/30 p-6 shadow-xl sm:p-9">
      <p className="text-center text-xs tracking-[0.3em] text-green-400">MC MERCH ACCOUNT</p>
      <h1 className="mt-3 text-center text-3xl font-mlacraftAlt">{isReset ? "RESET PASSWORD" : "RECOVER ACCOUNT"}</h1>
      <p className="mt-5 text-center text-sm text-gray-300">{isReset ? "Choose a new password for your account." : "Enter your account email and we’ll send a secure password reset link if it matches an account."}</p>

      {!message && <form onSubmit={submit} className="mt-8 space-y-4">
        {!isReset ? <label className="block text-sm">Email<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-4 py-3 text-white focus:border-green-400 focus:outline-none" /></label> : <>
          {passwordField("new-password", "New password", password, setPassword, showPassword, setShowPassword, "new-password")}
          {passwordField("confirm-new-password", "Confirm new password", confirmPassword, setConfirmPassword, showConfirmPassword, setShowConfirmPassword, "new-password")}
          <p className="text-xs text-gray-500">Use at least 8 characters.</p>
        </>}
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-green-700 px-5 py-3 font-bold transition hover:bg-green-600 disabled:opacity-60">{busy ? "PLEASE WAIT…" : isReset ? "SAVE NEW PASSWORD" : "SEND RESET LINK"}</button>
      </form>}
      {message && <p role="status" className="mt-8 rounded border border-green-800 bg-green-950/40 p-3 text-sm text-green-200">{message}</p>}
      <p className="mt-6 text-center text-sm"><Link to="/account" className="text-green-300 underline">Return to sign in</Link></p>
    </div>
  </main>;
}
