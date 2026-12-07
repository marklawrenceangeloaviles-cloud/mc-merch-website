import { useEffect, useState } from "react";
import { IoCloseOutline } from "react-icons/io5";
import { API_URL } from "../../context/ProductContext";
import { useAuth } from "../../context/AuthContext";

const money = (amount) => amount.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

export default function Popup({ orderPopup, setOrderPopup, cart }) {
  const { user } = useAuth();
  const [checkout, setCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [details, setDetails] = useState({ customerName: "", email: "", phone: "", address: "" });

  useEffect(() => {
    if (!user) return;
    setDetails((current) => ({
      ...current,
      customerName: user.name || current.customerName,
      email: user.email || current.email,
      phone: user.phone || current.phone,
      address: user.deliveryAddress || current.address,
    }));
  }, [user]);

  if (!orderPopup) return null;
  const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function submitOrder(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, items: cart.items.map(({ sku, productName, quantity }) => ({ sku, productName, quantity })) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "We could not save your order.");
      setPlacedOrder(result);
      cart.clear();
    } catch (error) {
      setMessage(error.message === "Failed to fetch"
        ? "The MC Merch server is unavailable. Start the backend and try again."
        : error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && setOrderPopup(false)}>
      <aside role="dialog" aria-modal="true" aria-labelledby="cart-title" className="h-full w-full max-w-lg overflow-y-auto bg-[#171717] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div><p className="text-xs tracking-widest text-green-400">MC MERCH</p><h2 id="cart-title" className="text-2xl font-minecraft">{placedOrder ? "Order placed" : checkout ? "Delivery details" : `Your Cart (${cart.items.reduce((n, item) => n + item.quantity, 0)})`}</h2></div>
          <button type="button" aria-label="Close cart" onClick={() => setOrderPopup(false)} className="rounded-full p-2 hover:bg-white/10"><IoCloseOutline className="text-2xl" /></button>
        </div>

        {placedOrder ? <div className="py-12 text-center">
          <p className="text-5xl text-green-400">✓</p>
          <h3 className="mt-5 text-xl font-bold">Your order request was saved!</h3>
          <p className="mt-3 text-gray-300">Order number: <strong className="text-white">{placedOrder.orderNumber}</strong></p>
          <p className="mt-2 text-gray-400">Total: {money(placedOrder.total)} · Status: Pending</p>
          <p className="mt-5 text-sm text-amber-200">Payment is due by Cash on Delivery. The store will confirm delivery details with you.</p>
          <p className={`mt-3 text-sm ${placedOrder.emailNotification === "sent" ? "text-green-300" : "text-amber-200"}`}>
            {placedOrder.emailNotification === "sent"
              ? `A confirmation email was sent to ${details.email}.`
              : "Your order was saved, but the email confirmation could not be sent. The store still received your order."}
          </p>
          <button onClick={() => setOrderPopup(false)} className="mt-8 rounded-full bg-green-700 px-6 py-3 font-bold hover:bg-green-600">Continue exploring</button>
        </div> : cart.items.length === 0 ? <div className="py-16 text-center"><p className="text-gray-300">Your inventory is empty.</p><button onClick={() => setOrderPopup(false)} className="mt-5 rounded-full bg-green-700 px-5 py-2 font-bold">Continue shopping</button></div> : checkout ? <>
          <form onSubmit={submitOrder} className="space-y-4 py-6">
            <p className="text-sm text-gray-300">Choose Cash on Delivery and add your delivery details. No online payment is taken.</p>
            <div className="rounded border border-green-800 bg-green-950/40 p-3 text-sm"><p className="font-bold text-green-200">Payment method: Cash on Delivery</p><p className="mt-1 text-gray-300">Pay the store when your order is delivered.</p></div>
            <label className="block text-sm">Full name<input required maxLength={120} autoComplete="name" value={details.customerName} onChange={(event) => setDetails({ ...details, customerName: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-black/30 px-3 py-3 text-white focus:border-green-400 focus:outline-none" /></label>
            <label className="block text-sm">Email<input required type="email" maxLength={254} autoComplete="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-black/30 px-3 py-3 text-white focus:border-green-400 focus:outline-none" /></label>
            <label className="block text-sm">Phone number<input required type="tel" maxLength={40} autoComplete="tel" value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-black/30 px-3 py-3 text-white focus:border-green-400 focus:outline-none" /></label>
            <label className="block text-sm">Delivery address<textarea required maxLength={500} autoComplete="street-address" rows={3} value={details.address} onChange={(event) => setDetails({ ...details, address: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-black/30 px-3 py-3 text-white focus:border-green-400 focus:outline-none" /></label>
            <div className="flex justify-between border-t border-white/15 pt-4 text-lg font-bold"><span>Order total</span><span>{money(total)}</span></div>
            {message && <p role="alert" className="text-sm text-red-300">{message}</p>}
            <button disabled={submitting} className="w-full rounded-full bg-green-700 px-5 py-3 font-bold transition hover:bg-green-600 disabled:cursor-wait disabled:opacity-60">{submitting ? "SAVING ORDER..." : "PLACE ORDER REQUEST"}</button>
            <button type="button" onClick={() => { setCheckout(false); setMessage(""); }} className="w-full text-sm text-gray-400 underline">Back to cart</button>
          </form>
        </> : <>
          <ul className="divide-y divide-white/10">
            {cart.items.map((item) => <li key={`${item.id}-${item.productName}`} className="flex gap-4 py-5">
              <img src={item.img} alt="" className="h-20 w-20 rounded object-cover" />
              <div className="min-w-0 flex-1"><h3 className="font-semibold">{item.productName}</h3><p className="mt-1 text-sm text-gray-400">{money(item.price)}</p>
                <div className="mt-3 flex items-center gap-3"><button aria-label={`Decrease ${item.productName} quantity`} onClick={() => cart.setQuantity(item.id, item.productName, item.quantity - 1)} className="h-7 w-7 rounded border border-white/20">−</button><span>{item.quantity}</span><button aria-label={`Increase ${item.productName} quantity`} disabled={item.stockQuantity != null && item.quantity >= item.stockQuantity} onClick={() => cart.setQuantity(item.id, item.productName, item.quantity + 1)} className="h-7 w-7 rounded border border-white/20 disabled:cursor-not-allowed disabled:opacity-40">+</button><button onClick={() => cart.removeItem(item.id, item.productName)} className="ml-auto text-sm text-red-300 underline">Remove</button></div>
              </div>
            </li>)}
          </ul>
          <div className="border-t border-white/15 pt-5"><div className="flex justify-between text-lg font-bold"><span>Subtotal</span><span>{money(total)}</span></div><p className="mt-2 text-xs text-gray-400">Payment method: Cash on Delivery</p><button type="button" onClick={() => setCheckout(true)} className="mt-5 w-full rounded-full bg-green-700 px-5 py-3 font-bold hover:bg-green-600">Continue to checkout</button><button onClick={cart.clear} className="mt-3 w-full text-sm text-gray-400 underline">Clear cart</button></div>
        </>}
      </aside>
    </div>
  );
}
