import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { useAuth } from "../../context/AuthContext";

export default function Account() {
  const { user, loading, authenticate, logout, updateDeliveryDetails } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileAddress, setProfileAddress] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name || "");
    setProfilePhone(user.phone || "");
    setProfileAddress(user.deliveryAddress || "");
  }, [user]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await authenticate(
        mode,
        mode === "register" ? { name, email, password } : { email, password },
      );
      setPassword("");
    } catch (authError) {
      setError(
        authError.message === "Failed to fetch"
          ? "The backend is unavailable. Start the server and try again."
          : authError.message,
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveDeliveryDetails(event) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileError("");
    setProfileMessage("");
    try {
      await updateDeliveryDetails({ name: profileName, phone: profilePhone, deliveryAddress: profileAddress });
      setProfileMessage("Your delivery details are saved for your next checkout.");
    } catch (saveError) {
      setProfileError(saveError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : saveError.message);
    } finally {
      setProfileBusy(false);
    }
  }

  return (
    <main className="min-h-[70vh] bg-[#171717] px-5 py-16 text-white">
      <div className="mx-auto max-w-xl rounded-xl border border-green-900 bg-black/30 p-6 shadow-xl sm:p-9">
        <p className="text-center text-xs tracking-[0.3em] text-green-400">
          MC MERCH ACCOUNT
        </p>
        <h1 className="mt-3 text-center text-3xl font-mlacraftAlt">
          {user
            ? "WELCOME BACK"
            : mode === "register"
              ? "JOIN THE ADVENTURE"
              : "SIGN IN"}
        </h1>

        {loading ? (
          <p className="py-10 text-center text-gray-400">
            Checking your account…
          </p>
        ) : user ? (
          <div className="py-8">
            <div className="text-center">
              <p className="text-xl font-bold">{user.name}</p>
              <p className="mt-1 text-gray-300">{user.email}</p>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/account/orders"
                className="rounded-full bg-green-700 px-5 py-3 font-bold hover:bg-green-600"
              >
                My orders
              </Link>
              <button
                onClick={() =>
                  logout().catch(() =>
                    setError("We could not sign you out. Please try again."),
                  )
                }
                className="rounded-full border border-white/20 px-5 py-3 font-bold hover:border-green-400"
              >
                Sign out
              </button>
            </div>
            {error && <p role="alert" className="mt-4 text-center text-sm text-red-300">{error}</p>}
            <section className="mt-9 border-t border-white/10 pt-6">
              <h2 className="text-center text-lg font-minecraft text-green-200">Saved delivery details</h2>
              <p className="mt-2 text-center text-sm text-gray-400">We’ll fill these in automatically at checkout. Your details stay on your account.</p>
              <form onSubmit={saveDeliveryDetails} className="mt-5 space-y-4">
                <label className="block text-sm">Full name<input required maxLength={120} autoComplete="name" value={profileName} onChange={(event) => setProfileName(event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-4 py-3 text-white focus:border-green-400 focus:outline-none" /></label>
                <label className="block text-sm">Phone number<input required type="tel" maxLength={40} autoComplete="tel" value={profilePhone} onChange={(event) => setProfilePhone(event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-4 py-3 text-white focus:border-green-400 focus:outline-none" /></label>
                <label className="block text-sm">Delivery address<textarea required maxLength={500} autoComplete="street-address" rows={3} value={profileAddress} onChange={(event) => setProfileAddress(event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-4 py-3 text-white focus:border-green-400 focus:outline-none" /></label>
                {profileError && <p role="alert" className="text-sm text-red-300">{profileError}</p>}
                {profileMessage && <p role="status" className="text-sm text-green-300">{profileMessage}</p>}
                <button disabled={profileBusy} className="w-full rounded-full border border-green-600 px-5 py-3 font-bold text-green-200 transition hover:bg-green-900/40 disabled:opacity-60">{profileBusy ? "SAVING…" : "SAVE DELIVERY DETAILS"}</button>
              </form>
            </section>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="mt-8 space-y-4">
              {mode === "register" && (
                <label className="block text-sm">
                  Full name
                  <input
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-4 py-3 text-white focus:border-green-400 focus:outline-none"
                  />
                </label>
              )}
              <label className="block text-sm">
                Email
                <input
                  required
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-4 py-3 text-white focus:border-green-400 focus:outline-none"
                />
              </label>
              <div className="block text-sm">
                <label htmlFor="account-password">Password</label>
                <span className="relative mt-1 block">
                  <input
                    id="account-password"
                    required
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    maxLength={128}
                    autoComplete={
                      mode === "register" ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded border border-white/20 bg-[#171717] px-4 py-3 pr-12 text-white focus:border-green-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-300 hover:text-green-300"
                  >
                    <span aria-hidden="true">
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                  </button>
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  At least 8 characters.
                </span>
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-300">
                  {error}
                </p>
              )}
              <button
                disabled={busy}
                className="w-full rounded-full bg-green-700 px-5 py-3 font-bold transition hover:bg-green-600 disabled:opacity-60"
              >
                {busy
                  ? "PLEASE WAIT…"
                  : mode === "register"
                    ? "CREATE ACCOUNT"
                    : "SIGN IN"}
              </button>
            </form>
            {mode === "login" && (
              <p className="mt-4 text-center text-sm">
                <Link to="/reset-password" className="text-green-300 underline">
                  Forgot password?
                </Link>
              </p>
            )}
            <p className="mt-6 text-center text-sm text-gray-300">
              {mode === "register"
                ? "Already have an account?"
                : "New to MC Merch?"}{" "}
              <button
                onClick={() => {
                  setMode(mode === "register" ? "login" : "register");
                  setError("");
                  setShowPassword(false);
                }}
                className="font-bold text-green-300 underline cursor-pointer"
              >
                {mode === "register" ? "Sign in" : "Create an account"}
              </button>
            </p>
          </>
        )}
        <p className="mt-6 text-center text-xs text-gray-500">
          Use your account to view orders placed while signed in. Guest orders
          remain available to the store admin.
        </p>
      </div>
    </main>
  );
}
