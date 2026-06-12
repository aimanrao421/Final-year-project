import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Order {
  id: string;
  customer: { firstName: string; lastName: string; phone: string; email: string; city: string; address: string; };
  items: { name: string; price: number; quantity: number; image?: string }[];
  subtotal: number;
  shipping: number;
  total: number;
  advance?: number;
  paymentMethod: string;
  status: string;
  createdAt: any;
}

export default function ManageOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selOrder, setSelOrder] = useState<Order | null>(null);
  const [filter, setFilter] = useState("all");
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { 
    setToast(msg); 
    setTimeout(() => setToast(""), 3000); 
  };

  const fetchOrders = async () => {
    try {
      const snap = await getDocs(collection(db, "orders"));
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Order));
      data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setOrders(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, "orders", id), { status });
    showToast(`✅ Status updated to ${status}`);
    fetchOrders();
    setSelOrder(prev => prev ? { ...prev, status } : null);
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("Delete karna chahte hain?")) return;
    await deleteDoc(doc(db, "orders", id));
    showToast("Order deleted.");
    setSelOrder(null);
    fetchOrders();
  };

  const statusColor: Record<string, { bg: string; color: string }> = {
    Pending: { bg: "#fef9c3", color: "#854d0e" },
    Confirmed: { bg: "#d1fae5", color: "#065f46" },
    Shipped: { bg: "#dbeafe", color: "#1e40af" },
    Delivered: { bg: "#dcfce7", color: "#14532d" },
    Cancelled: { bg: "#fee2e2", color: "#7f1d1d" },
  };

  const payIcon: Record<string, string> = { cod: "💵", jazzcash: "📱", easypaisa: "📱", bank: "🏦", card: "💳" };
  const filtered = orders.filter(o => filter === "all" || o.status === filter);

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      {toast && <div style={{ background: "#333", color: "#fff", padding: "10px", marginBottom: "10px", borderRadius: "5px" }}>{toast}</div>}
      
      <h1>Orders ({orders.length})</h1>

      <div style={{ marginBottom: 20 }}>
        {["all", "Pending", "Confirmed", "Delivered"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ marginRight: 5, padding: "8px 15px", cursor: "pointer" }}>{f}</button>
        ))}
      </div>

      {loading ? <p>Loading...</p> : (
        <div style={{ display: "flex", gap: "20px" }}>
          <div style={{ flex: 1 }}>
            {filtered.map(o => (
              <div key={o.id} onClick={() => setSelOrder(o)} style={{ padding: 15, border: "1px solid #ccc", marginBottom: 8, cursor: "pointer", backgroundColor: statusColor[o.status]?.bg || "#f9f9f9" }}>
                <p style={{ margin: 0, fontWeight: "bold" }}>{o.customer.firstName} - Rs.{o.total}</p>
              </div>
            ))}
          </div>

          {selOrder && (
            <div style={{ flex: 1, border: "1px solid #aaa", padding: 20, borderRadius: "10px" }}>
              <h2>{selOrder.customer.firstName}</h2>
              
              <div style={{ padding: "15px", background: "#f3f4f6", borderRadius: "8px", marginBottom: "15px" }}>
                <p style={{ margin: "5px 0" }}><strong>Total:</strong> Rs.{selOrder.total}</p>
                <p style={{ margin: "5px 0" }}><strong>Advance:</strong> Rs.{selOrder.advance || 0}</p>
                <p style={{ margin: "5px 0" }}><strong>Pending:</strong> Rs.{(selOrder.total - (selOrder.advance || 0))}</p>
                <p style={{ margin: "5px 0" }}><strong>Method:</strong> {payIcon[selOrder.paymentMethod] || "💳"} {selOrder.paymentMethod?.toUpperCase()}</p>
              </div>

              <div style={{ display: "flex", gap: 5, marginBottom: 15 }}>
                {["Pending", "Confirmed", "Delivered"].map(s => (
                  <button 
                    key={s} 
                    onClick={() => updateStatus(selOrder.id, s)}
                    style={{ 
                      padding: "8px", 
                      cursor: "pointer",
                      backgroundColor: selOrder.status === s ? "#f97316" : "#e5e7eb",
                      color: selOrder.status === s ? "#fff" : "#000",
                      border: "none",
                      borderRadius: "5px"
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => deleteOrder(selOrder.id)} 
                style={{ 
                  color: "red", 
                  padding: "10px", 
                  width: "100%", 
                  border: "1px solid red", 
                  backgroundColor: "#fee2e2",
                  borderRadius: "5px",
                  cursor: "pointer"
                }}
              >
                🗑️ Delete Order
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}