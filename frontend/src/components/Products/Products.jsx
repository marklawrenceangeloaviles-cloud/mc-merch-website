import OverworldBg from "../../assets/ProductsData/Overworld.png";
import { useProducts } from "../../context/ProductContext";
import ProductCard from "./ProductCard";

export default function Products() {
  const { products, loading, error } = useProducts();
  const featured = products.filter((product) => product.isFeatured);

  return (
    <div className="mb-12">
      <div className="container max-w-full">
        <div className="mb-10 w-full bg-center py-8 text-center mx-auto" style={{ backgroundImage: `url(${OverworldBg})` }}>
          <p className="min-h-8 text-sm font-minecraftia tracking-wider text-white text-shadow-md uppercase">Discover What's Popular!!!</p>
          <h1 data-aos="fade-up" className="text-3xl font-bold capitalize text-blue-400">Trending in the Overworld!</h1>
          <p data-aos="fade-up" className="text-xs text-black">Discover what's popular among Minecraft adventurers! Explore our trending collection of must-have merchandise, unique collectibles, and Minecraft-inspired essentials.</p>
        </div>
        {loading && <p className="py-10 text-center text-gray-400">Loading loot from the catalog…</p>}
        {error && <p role="alert" className="mx-5 rounded border border-red-800 bg-red-950/40 p-4 text-center text-red-200">{error}</p>}
        {!loading && !error && <div className="grid grid-cols-1 justify-items-center items-start gap-5 px-6 pt-7.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {featured.map((product, index) => <ProductCard key={product.id} product={product} animation="fade-up" delay={index * 150} />)}
        </div>}
      </div>
    </div>
  );
}
