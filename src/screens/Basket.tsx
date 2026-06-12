import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaCheckCircle, FaTimes, FaShoppingBasket, FaTruck } from "react-icons/fa";

interface CartItem { id: string; name: string; price: number; image: string; quantity: number; }

export default function Basket() {
  const location = useLocation();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("parisa_basket");
    return saved ? JSON.parse(saved) : [];
  });
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [isUpdated, setIsUpdated] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const shippingCost = 400;

  useEffect(() => {
    const newProduct = location.state?.product;
    if (newProduct) {
      setLastAdded(newProduct.name);
      setCartItems(prev => {
        const exists = prev.find(i => i.id === newProduct.id);
        const updated = exists
          ? prev.map(i => i.id === newProduct.id ? { ...i, quantity: i.quantity + 1 } : i)
          : [...prev, { ...newProduct, quantity: 1 }];
        localStorage.setItem("parisa_basket", JSON.stringify(updated));
        return updated;
      });
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleQtyChange = (id: string, val: number) => {
    if (val < 1) return;
    const updated = cartItems.map(i => i.id === id ? { ...i, quantity: val } : i);
    setCartItems(updated);
    setIsUpdated(true);
  };

  const handleRemove = (id: string) => {
    const updated = cartItems.filter(i => i.id !== id);
    setCartItems(updated);
    localStorage.setItem("parisa_basket", JSON.stringify(updated));
  };

  const handleUpdateBasket = () => {
    localStorage.setItem("parisa_basket", JSON.stringify(cartItems));
    setIsUpdated(false);
    alert("Basket Updated!");
  };

  const subtotal = cartItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const total = subtotal + shippingCost;

  if (cartItems.length === 0) return (
    <div style={{ maxWidth: "1100px", margin: "40px auto", padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ textAlign: "center", color: "#f97316", fontSize: "32px", marginBottom: "30px" }}>Basket</h1>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "15px 20px", backgroundColor: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: "8px", marginBottom: "20px" }}>
        <FaShoppingBasket color="#3b82f6" />
        <span style={{ fontSize: "15px" }}>Your basket is currently empty.</span>
      </div>
      <button onClick={() => navigate("/products")} style={{ padding: "12px 30px", backgroundColor: "#333", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
        Return to shop
      </button>
    </div>
  );

  return (
    <div style={{ maxWidth: "1100px", margin: "40px auto", padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ textAlign: "center", color: "#f97316", fontSize: "32px", marginBottom: "30px" }}>Basket</h1>

      {/* Added notification */}
      {lastAdded && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", backgroundColor: "#f0fdf4", border: "1px solid #86efac", borderRadius: "8px", marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <FaCheckCircle color="#22c55e" />
            <span>"{lastAdded}" has been added to your basket.</span>
          </div>
          <button onClick={() => navigate("/products")} style={{ backgroundColor: "#333", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "5px", cursor: "pointer", fontSize: "13px" }}>
            Continue shopping
          </button>
        </div>
      )}

      {/* Table */}
      <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #eee" }}>
            <th style={{ padding: "12px", textAlign: "left" }}></th>
            <th style={{ padding: "12px", textAlign: "left" }}></th>
            <th style={{ padding: "12px", textAlign: "left" }}>Product</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Price</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Quantity</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {cartItems.map(item => (
            <tr key={item.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
              <td style={{ padding: "14px 12px" }}><FaTimes color="#e11d48" style={{ cursor: "pointer" }} onClick={() => handleRemove(item.id)} /></td>
              <td style={{ padding: "14px 12px" }}><img src={item.image || "https://via.placeholder.com/60"} alt={item.name} style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "6px" }} /></td>
              <td style={{ padding: "14px 12px", fontWeight: "500" }}>{item.name}</td>
              <td style={{ padding: "14px 12px" }}>₨{item.price}.00</td>
              <td style={{ padding: "14px 12px" }}>
                <input type="number" value={item.quantity} min={1} onChange={e => handleQtyChange(item.id, parseInt(e.target.value))}
                  style={{ width: "65px", padding: "6px 8px", border: "1px solid #ddd", borderRadius: "5px", textAlign: "center" }} />
              </td>
              <td style={{ padding: "14px 12px", fontWeight: "bold" }}>₨{item.price * item.quantity}.00</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Actions */}
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "30px" }}>
        <div style={{ display: "flex", gap: "10px" }}>
          <input type="text" placeholder="Coupon code" style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px", width: "180px" }} />
          <button style={{ backgroundColor: "#f97316", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>Apply coupon</button>
        </div>
        <button onClick={handleUpdateBasket} disabled={!isUpdated}
          style={{ padding: "10px 20px", border: "1px solid #ddd", borderRadius: "5px", cursor: "pointer", backgroundColor: isUpdated ? "#333" : "#f5f5f5", color: isUpdated ? "#fff" : "#aaa", fontWeight: "bold" }}>
          Update basket
        </button>
      </div>

      {/* Totals */}
      <div style={{ maxWidth: "380px", marginLeft: "auto", border: "1px solid #eee", borderRadius: "10px", padding: "25px" }}>
        <h2 style={{ fontSize: "20px", marginBottom: "15px", borderBottom: "1px solid #eee", paddingBottom: "12px" }}>Basket totals</h2>

        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "15px" }}>
          <span>Subtotal</span><span>₨{subtotal}.00</span>
        </div>

        <div style={{ marginBottom: "15px", fontSize: "15px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span>Shipping</span>
            <span style={{ fontWeight: "bold" }}>Flat rate: ₨{shippingCost}.00</span>
          </div>
          <div style={{ textAlign: "right" }}>
            <span onClick={() => setShowAddressForm(!showAddressForm)} style={{ fontSize: "13px", color: "#666", cursor: "pointer", textDecoration: "underline" }}>
              Change address <FaTruck size={11} />
            </span>
            {showAddressForm && (
              <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <select style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }}>
                  <option>Pakistan</option>
                </select>
                <select style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }}>
                  <option value="">Select Province</option>
                  <option>Punjab</option><option>Sindh</option><option>KPK</option><option>Balochistan</option>
                </select>
                <input placeholder="City" style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <button onClick={() => setShowAddressForm(false)} style={{ backgroundColor: "#333", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", cursor: "pointer" }}>Update totals</button>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", fontWeight: "bold", borderTop: "1px solid #eee", paddingTop: "12px", marginBottom: "20px" }}>
          <span>Total</span><span>₨{total}.00</span>
        </div>

        <button
          onClick={() => navigate("/checkout", { state: { subtotal, shipping: shippingCost, cartItems } })}
          style={{ width: "100%", padding: "14px", backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "15px" }}
        >
          Proceed to checkout
        </button>
      </div>
    </div>
  );
}
