import { useState } from "react";
import { API_URL } from "../../context/ProductContext";

const Subscribe = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("");
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "We could not save your signup.");
      setStatus(result.message);
      setEmail("");
    } catch (error) {
      setStatus(error.message === "Failed to fetch"
        ? "The MC Merch server is unavailable. Start the backend and try again."
        : error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container max-w-full bg-black px-5 py-20 sm:px-8" aria-labelledby="newsletter-title">
      <div className="mx-auto max-w-5xl">
        <h2 id="newsletter-title" className="text-center text-2xl text-white sm:text-left sm:text-4xl font-mlacraftAlt">
          CLAIM YOUR LOOT NOW!
        </h2>
        <p className="mt-4 text-center text-lg text-gray-300">
          Get updates about exclusive merch drops, special deals, and news from our blocky world.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 px-2 sm:flex-row sm:px-10">
          <label htmlFor="newsletter-email" className="sr-only">Email address</label>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            className="w-full rounded border border-green-800 bg-[#171717] px-4 py-4 text-white placeholder:text-gray-400 focus:border-green-400 focus:outline-none focus:ring-2 focus:ring-green-700"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-green-700 px-6 py-4 font-bold tracking-wider text-white transition hover:bg-green-600 disabled:cursor-wait disabled:opacity-60 font-minecraftia text-xs"
          >
            {submitting ? "SAVING..." : "CLAIM YOUR LOOT"}
          </button>
        </form>
        <p role="status" aria-live="polite" className="mt-4 min-h-6 text-center text-sm text-green-300">{status}</p>
        <p className="text-center text-xs text-gray-500">Your email is saved for future updates. Email delivery is not set up yet.</p>
      </div>
    </section>
  );
};

export default Subscribe;
