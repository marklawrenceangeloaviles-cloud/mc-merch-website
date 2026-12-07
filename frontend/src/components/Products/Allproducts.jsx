import { useSearchParams } from "react-router-dom";
import { useProducts } from "../../context/ProductContext";
import ProductCard from "./ProductCard";

const grid = "grid grid-cols-1 justify-items-center items-start gap-5 px-6 pt-12 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";

function ProductSection({ title, products, animation = "fade-up" }) {
  if (!products.length) return null;
  return <section className="mt-15">
    <h2 className="bg-green-700 py-8 text-center text-2xl font-minecraft">{title}</h2>
    <div className={grid}>{products.map((product) => <ProductCard key={product.id} product={product} animation={animation} />)}</div>
  </section>;
}

export default function Allproducts() {
  const [searchParams] = useSearchParams();
  const searchText = searchParams.get("search")?.trim() || "";
  const searchTerm = searchText.toLowerCase();
  const { products, loading, error } = useProducts();
  const matches = products.filter((product) => `${product.productName} ${product.productCategory} ${product.rating || ""}`.toLowerCase().includes(searchTerm));
  const standardCategories = ["Apparel", "Plushies", "Accessories"];
  const otherCategories = [...new Set(products.filter((product) => !product.rating && !standardCategories.includes(product.productCategory)).map((product) => product.productCategory))].sort();

  return <section className="min-h-screen bg-[#171717] py-20 text-white">
    <div className="container mx-auto px-5">
      <h1 className="text-center text-4xl font-mlacraftAlt">{searchText ? "SEARCH RESULTS" : "ALL PRODUCTS"}</h1>
      <p className="mt-5 text-center text-gray-400">{searchText ? `Showing results for “${searchText}”` : "Welcome to the MC Merch Marketplace created by Markiess!"}</p>
    </div>

    {loading && <p className="py-14 text-center text-gray-400">Loading loot from the catalog…</p>}
    {error && <p role="alert" className="mx-5 mt-8 rounded border border-red-800 bg-red-950/40 p-4 text-center text-red-200">{error}</p>}
    {!loading && !error && searchText && <>
      {matches.length ? <div className={grid}>{matches.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="py-16 text-center text-gray-400">No loot matched that search. Try another product name or category.</p>}
    </>}
    {!loading && !error && !searchText && <>
      <div id="limited-edition"><ProductSection title="LIMITED EDITION" products={products.filter((product) => product.rating === "Limited Edition")} animation="fade-right" /></div>
      <div id="best-sellers"><ProductSection title="BEST SELLERS" products={products.filter((product) => product.rating === "Best Seller")} animation="fade-left" /></div>
      <ProductSection title="APPAREL" products={products.filter((product) => product.productCategory === "Apparel")} />
      <ProductSection title="PLUSHIES" products={products.filter((product) => product.productCategory === "Plushies")} />
      <ProductSection title="ACCESSORIES" products={products.filter((product) => product.productCategory === "Accessories")} />
      {otherCategories.map((category) => <ProductSection key={category} title={category.toUpperCase()} products={products.filter((product) => !product.rating && product.productCategory === category)} />)}
    </>}
  </section>;
}
