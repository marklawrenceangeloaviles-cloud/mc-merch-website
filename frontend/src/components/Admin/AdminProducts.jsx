import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, getProductImage, productImages, useProducts } from "../../context/ProductContext";

export default function AdminProducts() {
  const { refreshProducts } = useProducts();
  const [apiKey, setApiKey] = useState("");
  const [products, setProducts] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [savedId, setSavedId] = useState(null);
  const [notice, setNotice] = useState("");
  const [creating, setCreating] = useState(false);
  const [newProduct, setNewProduct] = useState({ sku: "", name: "", category: "Apparel", price: "", stockQuantity: 5, imageKey: "", badge: "", isFeatured: false });
  const [uploadingFor, setUploadingFor] = useState("");

  async function loadProducts(event) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    setSavedId(null);
    try {
      const response = await fetch(`${API_URL}/api/admin/products`, { headers: { Authorization: `Bearer ${apiKey}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not load products.");
      setProducts(result.products);
      setDrafts(Object.fromEntries(result.products.map((product) => [product.id, { ...product }])));
      setLoaded(true);
    } catch (fetchError) {
      setError(fetchError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : fetchError.message);
      setProducts([]);
      setLoaded(false);
    } finally {
      setLoading(false);
    }
  }

  function changeDraft(id, field, value) {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [field]: value } }));
    setSavedId(null);
  }

  async function saveProduct(id) {
    setError("");
    setSavedId(null);
    try {
      const { name, category, price, badge, isFeatured, isActive, imageKey, stockQuantity } = drafts[id];
      const response = await fetch(`${API_URL}/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ name, category, price: Number(price), badge, isFeatured, isActive, imageKey, stockQuantity }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not save product.");
      setProducts((current) => current.map((product) => product.id === id ? { ...product, ...drafts[id], price: Number(drafts[id].price) } : product));
      setSavedId(id);
      refreshProducts();
    } catch (saveError) {
      setError(saveError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : saveError.message);
    }
  }

  async function createProduct(event) {
    event.preventDefault();
    setCreating(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_URL}/api/admin/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ ...newProduct, price: Number(newProduct.price) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not add product.");
      setNewProduct({ sku: "", name: "", category: "Apparel", price: "", stockQuantity: 5, imageKey: "", badge: "", isFeatured: false });
      setNotice("Product added to the catalog.");
      await loadProducts();
      refreshProducts();
    } catch (createError) {
      setError(createError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : createError.message);
    } finally {
      setCreating(false);
    }
  }

  async function uploadImage(file, targetId = "new") {
    if (!file) return;
    setUploadingFor(String(targetId));
    setError("");
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch(`${API_URL}/api/admin/uploads/products`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Image upload failed.");
      if (targetId === "new") setNewProduct((current) => ({ ...current, imageKey: result.imageKey }));
      else changeDraft(targetId, "imageKey", result.imageKey);
      setNotice("Image uploaded. Save the product to use it in the catalog.");
    } catch (uploadError) {
      setError(uploadError.message === "Failed to fetch" ? "The backend is unavailable. Start the server and try again." : uploadError.message);
    } finally {
      setUploadingFor("");
    }
  }

  return <main className="min-h-screen bg-[#171717] px-4 py-12 text-white sm:px-8">
    <div className="mx-auto max-w-6xl">
      <p className="text-center text-xs tracking-[0.3em] text-green-400">MC MERCH ADMIN</p>
      <h1 className="mt-3 text-center text-3xl font-mlacraftAlt sm:text-5xl">CATALOG CHEST</h1>
      <div className="mt-5 flex justify-center gap-3 text-sm"><Link to="/admin/orders" className="rounded border border-white/20 px-4 py-2 text-gray-300 hover:border-green-500 hover:text-white">Orders</Link><span className="rounded bg-green-800 px-4 py-2 font-bold">Products</span></div>
      <p className="mx-auto mt-4 max-w-2xl text-center text-gray-300">Edit catalog details, spotlight products, and hide items from the storefront while preserving their order history.</p>

      <form onSubmit={loadProducts} className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <label htmlFor="catalog-admin-key" className="sr-only">Admin key</label>
        <input id="catalog-admin-key" type="password" autoComplete="current-password" required value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="Enter admin key" className="min-w-0 flex-1 rounded border border-green-800 bg-black/40 px-4 py-3 text-white focus:border-green-400 focus:outline-none" />
        <button disabled={loading} className="rounded bg-green-700 px-6 py-3 font-bold transition hover:bg-green-600 disabled:opacity-60">{loading ? "OPENING..." : loaded ? "REFRESH CATALOG" : "OPEN CATALOG CHEST"}</button>
      </form>
      {error && <p role="alert" className="mx-auto mt-4 max-w-3xl text-center text-red-300">{error}</p>}
      {notice && <p role="status" className="mx-auto mt-4 max-w-3xl text-center text-green-300">{notice}</p>}
      {loaded && <h2 className="mt-10 text-xl font-minecraft">Products in the catalog ({products.length})</h2>}
      {!loaded && !error && <p className="mt-12 text-center text-gray-400">Enter the admin key to load products.</p>}

      {loaded && <form onSubmit={createProduct} className="mt-6 rounded-lg border border-green-800 bg-black/30 p-5 shadow-lg">
        <h2 className="text-xl font-minecraft text-green-200">Add a new product</h2>
        <p className="mt-2 text-sm text-gray-400">New products can use one of the existing Minecraft images. SKU must be unique.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm">SKU<input required maxLength={40} pattern="[A-Z0-9-]{2,40}" value={newProduct.sku} onChange={(event) => setNewProduct({ ...newProduct, sku: event.target.value.toUpperCase() })} placeholder="e.g. TSH-006" className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /></label>
          <label className="text-sm sm:col-span-2">Product name<input required maxLength={180} value={newProduct.name} onChange={(event) => setNewProduct({ ...newProduct, name: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /></label>
          <label className="text-sm">Category<select value={newProduct.category} onChange={(event) => setNewProduct({ ...newProduct, category: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none">{["Apparel", "Plushies", "Accessories", "Electronics", "Drinkware", "Stickers and Decals", "Footwear", "Home Decor", "Collectibles"].map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="text-sm">Price (PHP)<input required type="number" min="0.01" max="9999999.99" step="0.01" value={newProduct.price} onChange={(event) => setNewProduct({ ...newProduct, price: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /></label>
          <label className="text-sm">Stock quantity<input required type="number" min="0" step="1" value={newProduct.stockQuantity} onChange={(event) => setNewProduct({ ...newProduct, stockQuantity: Number(event.target.value) })} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /><span className="mt-1 block text-xs text-gray-500">New products start at 5 units. Adjust as needed.</span></label>
          <label className="text-sm">Product image<select required value={newProduct.imageKey} onChange={(event) => setNewProduct({ ...newProduct, imageKey: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none"><option value="">Choose an existing image</option>{newProduct.imageKey.startsWith("custom-") && <option value={newProduct.imageKey}>Uploaded custom image</option>}{Object.keys(productImages).map((key) => <option key={key} value={key}>{key}</option>)}</select></label>
          <label className="text-sm">Or upload an image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { uploadImage(event.target.files?.[0]); event.target.value = ""; }} className="mt-1 block w-full text-xs text-gray-300 file:mr-3 file:rounded file:border-0 file:bg-green-800 file:px-3 file:py-2 file:text-white" /><span className="mt-1 block text-xs text-gray-500">PNG, JPG, or WebP · max 5 MB</span></label>
          {newProduct.imageKey && <img src={getProductImage(newProduct.imageKey)} alt="Selected product" className="h-20 w-20 rounded border border-green-800 object-cover" />}
          <label className="text-sm">Badge<select value={newProduct.badge} onChange={(event) => setNewProduct({ ...newProduct, badge: event.target.value })} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none"><option value="">None</option><option value="Limited Edition">Limited Edition</option><option value="Best Seller">Best Seller</option></select></label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={newProduct.isFeatured} onChange={(event) => setNewProduct({ ...newProduct, isFeatured: event.target.checked })} className="accent-green-600" />Feature on home</label>
          <button disabled={creating || uploadingFor === "new"} className="rounded bg-green-700 px-5 py-2 font-bold transition hover:bg-green-600 disabled:cursor-wait disabled:opacity-60 sm:col-span-2 lg:col-span-1">{creating ? "ADDING..." : uploadingFor === "new" ? "UPLOADING IMAGE..." : "ADD TO CATALOG"}</button>
        </div>
      </form>}

      {loaded && <div className="mt-5 space-y-4">{products.map((product) => {
        const draft = drafts[product.id];
        return <article key={product.id} className="grid gap-5 rounded-lg border border-green-900/70 bg-black/30 p-5 shadow-lg shadow-black/20 md:grid-cols-[120px_1fr]">
          <div className="flex flex-col items-center gap-2"><img src={getProductImage(draft.imageKey || product.imageKey)} alt={product.name} className="h-28 w-28 rounded object-cover" /><span className="text-xs tracking-widest text-green-300">{product.sku}</span><label className="cursor-pointer text-center text-xs text-green-200 underline">Upload replacement<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { uploadImage(event.target.files?.[0], product.id); event.target.value = ""; }} className="sr-only" /></label>{uploadingFor === String(product.id) && <span className="text-xs text-gray-400">Uploading…</span>}</div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm sm:col-span-2">Product name<input value={draft.name} maxLength={180} onChange={(event) => changeDraft(product.id, "name", event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /></label>
            <label className="text-sm">Category<input value={draft.category} maxLength={100} onChange={(event) => changeDraft(product.id, "category", event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /></label>
            <label className="text-sm">Price (PHP)<input type="number" min="0.01" max="9999999.99" step="0.01" value={draft.price} onChange={(event) => changeDraft(product.id, "price", event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /></label>
            <label className="text-sm">Stock quantity<input required type="number" min="0" step="1" value={draft.stockQuantity} onChange={(event) => changeDraft(product.id, "stockQuantity", Number(event.target.value))} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none" /></label>
            <label className="text-sm">Badge<select value={draft.badge} onChange={(event) => changeDraft(product.id, "badge", event.target.value)} className="mt-1 w-full rounded border border-white/20 bg-[#171717] px-3 py-2 text-white focus:border-green-400 focus:outline-none"><option value="">None</option><option value="Limited Edition">Limited Edition</option><option value="Best Seller">Best Seller</option></select></label>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:col-span-2 lg:col-span-2">
              <label className="flex items-center gap-2"><input type="checkbox" checked={draft.isFeatured} onChange={(event) => changeDraft(product.id, "isFeatured", event.target.checked)} className="accent-green-600" />Featured on home</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={draft.isActive} onChange={(event) => changeDraft(product.id, "isActive", event.target.checked)} className="accent-green-600" />Visible in store</label>
            </div>
            <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-2 lg:justify-end"><button onClick={() => saveProduct(product.id)} disabled={uploadingFor === String(product.id)} className="rounded bg-green-700 px-5 py-2 font-bold transition hover:bg-green-600 disabled:opacity-50">Save product</button>{savedId === product.id && <span role="status" className="text-sm text-green-300">Saved!</span>}</div>
          </div>
        </article>;
      })}</div>}
    </div>
  </main>;
}
