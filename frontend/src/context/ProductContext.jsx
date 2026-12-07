import { createContext, useContext, useEffect, useState } from "react";
import Limited1 from "../assets/Limited Edition/Limited1.png";
import Limited2 from "../assets/Limited Edition/Limited2.jpg";
import Limited3 from "../assets/Limited Edition/Limited3.png";
import Limited4 from "../assets/Limited Edition/Limited4.png";
import Limited5 from "../assets/Limited Edition/Limited5.jpg";
import Best1 from "../assets/BestSellers/BestSeller1.jpg";
import Best2 from "../assets/BestSellers/BestSeller2.png";
import Best3 from "../assets/BestSellers/BestSeller3.jpg";
import Best4 from "../assets/BestSellers/BestSeller4.jpg";
import Best5 from "../assets/BestSellers/BestSeller5.png";
import Tshirt1 from "../assets/MCshirts/T-shirt1.png";
import Tshirt2 from "../assets/MCshirts/T-shirt2.png";
import Tshirt3 from "../assets/MCshirts/T-shirt3.png";
import Tshirt4 from "../assets/MCshirts/T-shirt4.png";
import Tshirt5 from "../assets/MCshirts/T-shirt5.png";
import Plushie1 from "../assets/Plushies/Plushy1.jpg";
import Plushie2 from "../assets/Plushies/Plushy2.png";
import Plushie3 from "../assets/Plushies/Plushy3.jpg";
import Plushie4 from "../assets/Plushies/Plushy4.png";
import Plushie5 from "../assets/Plushies/Plushy5.png";
import Accessory1 from "../assets/Accessories/Accessories 1.jpg";
import Accessory2 from "../assets/Accessories/Accessories 2.jpg";
import Accessory3 from "../assets/Accessories/Accessories 3.png";
import Accessory4 from "../assets/Accessories/Accessories 4.jpg";
import Accessory5 from "../assets/Accessories/Accessories 5.jpg";

export const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000" : window.location.origin);
const ProductContext = createContext({ products: [], loading: true, error: "" });
const images = {
  "limited-1": Limited1, "limited-2": Limited2, "limited-3": Limited3, "limited-4": Limited4, "limited-5": Limited5,
  "best-1": Best1, "best-2": Best2, "best-3": Best3, "best-4": Best4, "best-5": Best5,
  "tshirt-1": Tshirt1, "tshirt-2": Tshirt2, "tshirt-3": Tshirt3, "tshirt-4": Tshirt4, "tshirt-5": Tshirt5,
  "plushie-1": Plushie1, "plushie-2": Plushie2, "plushie-3": Plushie3, "plushie-4": Plushie4, "plushie-5": Plushie5,
  "accessory-1": Accessory1, "accessory-2": Accessory2, "accessory-3": Accessory3, "accessory-4": Accessory4, "accessory-5": Accessory5,
};
export const productImages = images;
export const getProductImage = (imageKey) => images[imageKey] || `${API_URL}/uploads/products/${encodeURIComponent(imageKey)}`;

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/products`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load products.");
        return result.products;
      })
      .then((rows) => {
        if (!active) return;
        setProducts(rows.map((product) => ({ ...product, img: getProductImage(product.imageKey) })));
      })
      .catch(() => {
        if (active) setError("The product catalog is unavailable. Make sure the backend is running and the catalog table is set up.");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [reloadVersion]);

  return <ProductContext.Provider value={{ products, loading, error, refreshProducts: () => setReloadVersion((version) => version + 1) }}>{children}</ProductContext.Provider>;
}

export function useProducts() {
  return useContext(ProductContext);
}
