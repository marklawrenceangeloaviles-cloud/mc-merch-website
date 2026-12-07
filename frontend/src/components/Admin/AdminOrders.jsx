import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../context/ProductContext";

const money = (amount) => Number(amount).toLocaleString("en-PH", { style: "currency", currency: "PHP" });

export default function AdminOrders() {
  const [apiKey, setApiKey] = useState("");
  const [orders, setOrders] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadOrders(event) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_URL}/api/admin/orders`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not load orders.");
      setOrders(result.orders);
      setLoaded(true);
    } catch (fetchError) {
      setError(fetchError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : fetchError.message);
      setOrders([]);
      setLoaded(false);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(orderId, status) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not update order.");
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status: result.status } : order));
      if (result.emailNotification === "sent") setNotice(`${result.orderNumber} was updated and the customer was emailed.`);
      else if (result.emailNotification === "not_needed") setNotice(`${result.orderNumber} already has that status.`);
      else setNotice(`${result.orderNumber} was updated, but the customer email could not be sent.`);
    } catch (fetchError) {
      setError(fetchError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : fetchError.message);
    }
  }

  return (
    <main className="min-h-screen bg-[#171717] px-4 py-12 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-xs tracking-[0.3em] text-green-400">MC MERCH ADMIN</p>
        <h1 className="mt-3 text-center text-3xl font-mlacraftAlt sm:text-5xl">ORDER CHEST</h1>
        <div className="mt-5 flex justify-center gap-3 text-sm"><span className="rounded bg-green-800 px-4 py-2 font-bold">Orders</span><Link to="/admin/products" className="rounded border border-white/20 px-4 py-2 text-gray-300 hover:border-green-500 hover:text-white">Products</Link></div>
        <p className="mx-auto mt-4 max-w-2xl text-center text-gray-300">Review customer requests and update their status. This local admin page contains private customer details.</p>

        <form onSubmit={loadOrders} className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <label htmlFor="admin-key" className="sr-only">Admin API key</label>
          <input id="admin-key" type="password" autoComplete="current-password" required value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="Enter admin key" className="min-w-0 flex-1 rounded border border-green-800 bg-black/40 px-4 py-3 text-white focus:border-green-400 focus:outline-none" />
          <button disabled={loading} className="rounded bg-green-700 px-6 py-3 font-bold transition hover:bg-green-600 disabled:opacity-60">{loading ? "OPENING..." : "OPEN ORDER CHEST"}</button>
        </form>
        {error && <p role="alert" className="mx-auto mt-4 max-w-2xl text-center text-red-300">{error}</p>}
        {notice && <p role="status" className="mx-auto mt-4 max-w-2xl rounded border border-green-800 bg-green-950/40 p-3 text-center text-sm text-green-200">{notice}</p>}

        {orders.length === 0 && !loading && !error && !loaded && <p className="mt-12 text-center text-gray-400">Enter the admin key to load orders.</p>}
        {orders.length === 0 && !loading && !error && loaded && <p className="mt-12 text-center text-gray-400">No orders yet. New requests will appear here.</p>}
        {orders.length > 0 && <div className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-minecraft">Recent orders ({orders.length})</h2><button type="button" onClick={loadOrders} className="rounded border border-green-700 px-4 py-2 text-sm text-green-200 hover:bg-green-900/40">Refresh</button></div>
          {orders.map((order) => <article key={order.id} className="rounded-lg border border-green-900/70 bg-black/30 p-5 shadow-lg shadow-black/20 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div><p className="text-xs tracking-widest text-green-400">{order.orderNumber}</p><h3 className="mt-1 text-xl font-bold">{order.customerName}</h3><p className="mt-1 text-sm text-gray-300">{order.email} · {order.phone}</p><p className="mt-2 whitespace-pre-wrap text-sm text-gray-400">{order.address}</p></div>
              <div className="text-right"><p className="text-lg font-bold">{money(order.total)}</p><p className="mt-1 text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p><p className="mt-2 text-xs text-amber-200">Payment: {order.paymentMethod === "cash_on_delivery" ? "Cash on Delivery" : "Not recorded (older order)"}</p><label className="mt-3 block text-left text-xs text-gray-400">Status<select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)} className="mt-1 block rounded border border-green-800 bg-[#171717] px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-700"><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option></select></label></div>
            </div>
            <ul className="mt-4 space-y-2">{order.items.map((item, index) => <li key={`${order.id}-${index}`} className="flex flex-wrap justify-between gap-2 text-sm"><span>{item.productName} <span className="text-gray-400">× {item.quantity}</span></span><span className="text-gray-300">{money(item.lineTotal)}</span></li>)}</ul>
          </article>)}
        </div>}
      </div>
    </main>
  );
}
