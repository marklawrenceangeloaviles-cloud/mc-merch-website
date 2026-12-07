import ProductCard from "./ProductCard";
import { useProducts } from "../../context/ProductContext";

export default function Accessories({ searchTerm = "", showHeader = true, gridClassName = "grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 justify-items-center items-start gap-5 gap-y-15 px-6 pt-25", aosAnimation = "zoom-in" }) {
  const { products, loading, error } = useProducts();
  const visible = products.filter((product) => product.productCategory === "Accessories" && product.productName.toLowerCase().includes(searchTerm));
  return <section className={`bg-[#171717] text-white ${showHeader ? "min-h-screen py-20" : "py-0"}`}>
    {showHeader && <div className="container mx-auto px-5"><h1 className="text-center text-4xl font-mlacraftAlt">ACCESSORIES</h1><p className="mt-5 text-center text-gray-400">Welcome to the Accessories Collection!</p></div>}
    {showHeader && loading && <p className="py-10 text-center text-gray-400">Loading loot from the catalog…</p>}
    {showHeader && error && <p role="alert" className="mx-5 mt-8 rounded border border-red-800 p-4 text-center text-red-200">{error}</p>}
    {!loading && !error && <div className={gridClassName}>{visible.map((product) => <ProductCard key={product.id} product={product} animation={aosAnimation} />)}</div>}
  </section>;
}
