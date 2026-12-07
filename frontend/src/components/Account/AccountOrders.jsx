import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../context/ProductContext";
import { useAuth } from "../../context/AuthContext";

const money = (amount) => Number(amount).toLocaleString("en-PH", { style: "currency", currency: "PHP" });

export default function AccountOrders() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { setLoading(false); return; }
    fetch(`${API_URL}/api/account/orders`, { credentials: "include" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load your orders.");
        return result.orders;
      })
      .then(setOrders)
      .catch((fetchError) => setError(fetchError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : fetchError.message))
      .finally(() => setLoading(false));
  }, [authLoading, user]);

  return <main className="min-h-[70vh] bg-[#171717] px-5 py-16 text-white"><div className="mx-auto max-w-4xl">
    <p className="text-center text-xs tracking-[0.3em] text-green-400">MC MERCH ACCOUNT</p><h1 className="mt-3 text-center text-3xl font-mlacraftAlt">MY ORDERS</h1>
    {authLoading || loading ? <p className="py-12 text-center text-gray-400">Loading your orders…</p> : !user ? <div className="py-12 text-center"><p className="text-gray-300">Sign in to view orders placed with your account.</p><Link to="/account" className="mt-5 inline-flex rounded-full bg-green-700 px-5 py-3 font-bold">Sign in</Link></div> : error ? <p role="alert" className="mt-8 rounded border border-red-800 p-4 text-center text-red-200">{error}</p> : orders.length === 0 ? <p className="py-12 text-center text-gray-400">No orders have been placed while signed in yet.</p> : <div className="mt-8 space-y-5">{orders.map((order) => <article key={order.orderNumber} className="rounded-lg border border-green-900/70 bg-black/30 p-5"><div className="flex flex-wrap justify-between gap-3 border-b border-white/10 pb-3"><div><p className="text-xs tracking-widest text-green-300">{order.orderNumber}</p><p className="mt-1 font-bold capitalize">{order.status}</p></div><div className="text-right"><p className="font-bold">{money(order.total)}</p><p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p></div></div><ul className="mt-4 space-y-2 text-sm">{order.items.map((item, index) => <li key={`${order.orderNumber}-${index}`} className="flex justify-between gap-3"><span>{item.name} × {item.quantity}</span><span>{money(item.lineTotal)}</span></li>)}</ul><p className="mt-4 text-xs text-amber-200">Cash on delivery · payment is due to the store on delivery.</p></article>)}</div>}
  </div></main>;
}
