import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";

interface Product {
  id: string;
  name: string;
  price: number; // Frontend math calculations ke liye number hi rahega
  image: string;
  description?: string;
}

// Fallback products agar Firebase mein abhi koi data na mile
const fallbackProducts: Product[] = [
  { id: "f1", name: "Hair Serum", price: 1200, image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=400", description: "Premium hair serum for silky smooth hair." },
  { id: "f2", name: "Face Cream", price: 950, image: "https://images.unsplash.com/photo-1570194065650-d99fb4ee8e39?w=400", description: "Anti-aging face cream with natural ingredients." },
  { id: "f3", name: "Nail Polish Set", price: 800, image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400", description: "Set of 6 vibrant nail polish colors." },
];

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortType, setSortType] = useState("default");
  const [addedId, setAddedId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // 🔥 FIX: Collection name ko badal kar Capital 'Products' kar diya hai taake purana aur naya data mix ho jaye
        const snap = await getDocs(collection(db, "Products"));
        
        if (snap.empty) {
          setProducts(fallbackProducts);
        } else {
          const fetchedData = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: data.name || "Unnamed Product",
              // 🔥 FIX: String price ("800") ko real Number (800) mein safe convert karne ke liye regex theek kiya
              price: data.price ? Number(String(data.price).replace(/[^0-9]/g, "")) : 0,
              image: data.image || "https://via.placeholder.com/300",
              description: data.description || "",
            } as Product;
          });
          setProducts(fetchedData);
        }
      } catch (error) {
        console.error("Frontend Fetch Error:", error);
        setProducts(fallbackProducts);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToBasket = (product: Product) => {
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
    navigate("/basket", { state: { product } });
  };

  const sorted = [...products].sort((a, b) => {
    if (sortType === "lowToHigh") return a.price - b.price;
    if (sortType === "highToLow") return b.price - a.price;
    return 0;
  });

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", paddingBottom: "50px", fontFamily: "Arial, sans-serif" }}>
      {/* Banner */}
      <div style={{ width: "100%", height: "280px", marginBottom: "30px", overflow: "hidden" }}>
        <img
          src="https://img.freepik.com/premium-photo/flat-lay-assortment-beauty-products_926199-2905006.jpg"
          alt="Products Banner"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      {/* Filter Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 20px", marginBottom: "25px", flexWrap: "wrap", gap: "10px" }}>
        <p style={{ fontSize: "15px", color: "#777", margin: 0 }}>
          Showing all <strong>{products.length}</strong> results
        </p>
        <select
          value={sortType}
          onChange={e => setSortType(e.target.value)}
          style={{ padding: "10px 14px", borderRadius: "5px", border: "1px solid #ddd", outline: "none", color: "#555", cursor: "pointer", fontSize: "14px" }}
        >
          <option value="default">Default sorting</option>
          <option value="lowToHigh">Sort by price: low to high</option>
          <option value="highToLow">Sort by price: high to low</option>
        </select>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "80px", fontSize: "18px", color: "#f97316" }}>
          Loading products...
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "30px", padding: "0 20px" }}>
          {sorted.map(p => (
            <div key={p.id} style={{ textAlign: "center" }}>
              {/* Product Image */}
              <div style={{ overflow: "hidden", borderRadius: "8px", marginBottom: "14px", height: "280px" }}>
                <img
                  src={p.image}
                  alt={p.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" }}
                  onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
                  onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/300";
                  }}
                />
              </div>
              <h3 style={{ fontSize: "17px", fontWeight: "500", color: "#333", marginBottom: "6px" }}>
                {p.name}
              </h3>
              {p.description && (
                <p style={{ fontSize: "13px", color: "#999", marginBottom: "8px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {p.description}
                </p>
              )}
              <p style={{ fontSize: "16px", fontWeight: "bold", color: "#f97316", marginBottom: "12px" }}>
                Rs. {p.price.toLocaleString()}
              </p>
              <button
                onClick={() => handleAddToBasket(p)}
                style={{
                  backgroundColor: addedId === p.id ? "#22c55e" : "#333",
                  color: "#fff",
                  border: "none",
                  padding: "10px 24px",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  transition: "background-color 0.3s",
                  width: "100%",
                  maxWidth: "200px",
                }}
              >
                {addedId === p.id ? "✓ Added!" : "Add to basket"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}