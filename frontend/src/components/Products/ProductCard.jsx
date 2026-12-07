import { useCart } from "../../context/CartContext";

const formatPrice = (price) => price.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

export default function ProductCard({ product, animation = "zoom-in", delay }) {
  const { addItem, items } = useCart();
  const quantityInCart = items.find((item) => item.id === product.id && item.productName === product.productName)?.quantity || 0;
  const outOfStock = product.stockQuantity === 0;
  const reachedLimit = product.stockQuantity != null && quantityInCart >= product.stockQuantity;
  const addLabel = outOfStock ? "Out of stock" : reachedLimit ? "Stock limit reached" : "Add to cart";

  return (
    <article data-aos={animation} data-aos-delay={delay} className="space-y-3 w-full max-w-62.5 flex flex-col items-center text-center">
      <div className="relative group overflow-hidden rounded-md">
        <img src={product.img} alt={product.productName} className="h-60 w-full object-cover object-center rounded-md transition-transform duration-500 group-hover:scale-105" />
        {product.rating && <span className="absolute top-0 right-0 bg-green-700 text-white text-sm font-semibold px-3 py-2 shadow-md">{product.rating}</span>}
        {product.stockQuantity !== null && <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-1 text-xs text-white">{outOfStock ? "Out of stock" : `${product.stockQuantity} in stock`}</span>}
        <button type="button" disabled={outOfStock || reachedLimit} onClick={() => addItem(product)} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-green-700 px-4 py-2 text-sm font-bold text-white shadow opacity-100 transition-opacity hover:bg-green-600 disabled:cursor-not-allowed disabled:bg-gray-700 sm:opacity-0 sm:group-hover:opacity-100">{addLabel}</button>
      </div>
      <div className="w-full text-center space-y-1">
        <h3 className="font-mono text-base line-clamp-2 min-h-1 flex justify-center">{product.productName}</h3>
        <p className="text-sm">{product.productCategory}</p>
        <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
        <button type="button" disabled={outOfStock || reachedLimit} onClick={() => addItem(product)} className="rounded-full bg-green-700 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-gray-700 sm:hidden">{addLabel}</button>
      </div>
    </article>
  );
}
