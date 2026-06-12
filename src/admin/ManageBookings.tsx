import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Booking {
  id: string;
  bookingRef?: string;
  userId: string;
  userName: string;
  phone: string;
  userEmail: string;
  address: string;
  city: string;
  serviceName: string;
  subService: string;
  totalPrice: number;
  advance: number;
  bookingDate: string;
  bookingTime: string;
  status: string;
  paymentMethod: string;
  paymentStatus?: string;
  createdAt: any;
}

const sendNotification = async (userId: string, title: string, message: string, type: string) => {
  try { await addDoc(collection(db, "Notification"), { userId, title, message, type, read: false, createdAt: serverTimestamp() }); }
  catch (e) { console.error(e); }
};

const STATUS_CONFIG: Record<string, any> = {
  Pending: { bg: "#fef9c3", color: "#854d0e", border: "#f59e0b", icon: "⏳" },
  Confirmed: { bg: "#d1fae5", color: "#065f46", border: "#10b981", icon: "✅" },
  "In Progress": { bg: "#ede9fe", color: "#4c1d95", border: "#8b5cf6", icon: "🔄" },
  Completed: { bg: "#dcfce7", color: "#14532d", border: "#22c55e", icon: "🎉" },
  Cancelled: { bg: "#fee2e2", color: "#7f1d1d", border: "#ef4444", icon: "❌" },
};

const PAY_ICONS: Record<string, string> = { cod: "💵 COD", stripe: "💳 Stripe", jazzcash: "📱 JazzCash", easypaisa: "📱 EasyPaisa" };

export default function ManageBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 4000); };

  const fetchAll = async () => {
    try {
      const snap = await getDocs(collection(db, "Bookings"));
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking));
      data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setBookings(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchAll(); }, []);

  const updateStatus = async (booking: Booking, newStatus: string) => {
    await updateDoc(doc(db, "Bookings", booking.id), { status: newStatus });
    if (booking.userId) {
      await sendNotification(booking.userId, `Status Update: ${newStatus}`, `Aapki booking ${newStatus} ho gayi hai.`, newStatus);
    }
    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: newStatus } : b));
    setSelected(prev => prev?.id === booking.id ? { ...prev, status: newStatus } : prev);
    showToast(`✅ Status updated to "${newStatus}"`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this booking?")) return;
    await deleteDoc(doc(db, "Bookings", id));
    setBookings(prev => prev.filter(b => b.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const filtered = filter === "all" ? bookings : bookings.filter(b => b.status === filter);
  const allStatuses = Object.keys(STATUS_CONFIG);

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "18px" }}>
        <h1>All Bookings ({bookings.length})</h1>
        <button onClick={fetchAll}>🔄 Refresh</button>
      </div>

      {toast && <div style={{ background: "#d1fae5", padding: "10px", marginBottom: "10px", borderRadius: "8px" }}>{toast}</div>}

      <div style={{ display: "flex", gap: "6px", marginBottom: "18px" }}>
        {["all", ...allStatuses].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "8px", cursor: "pointer" }}>{f}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: "20px" }}>
        <div style={{ flex: 1 }}>
          {filtered.map(b => (
            <div key={b.id} onClick={() => setSelected(b)} style={{ padding: "15px", border: "1px solid #ddd", borderRadius: "8px", cursor: "pointer", marginBottom: "5px" }}>
              <strong>{b.userName}</strong> - {b.serviceName} <br />
              <small>📅 {b.bookingDate} | 💰 Rs.{b.totalPrice}</small>
            </div>
          ))}
        </div>

        {selected && (
          <div style={{ flex: 1.3, padding: "20px", border: "1px solid #ccc", borderRadius: "12px" }}>
            <h2>Booking Detail</h2>
            <p>👤 <strong>{selected.userName}</strong></p>
            <p>📞 {selected.phone}</p>
            <p>📍 {selected.address}</p>
            
            <div style={{ background: "#fef9c3", padding: "15px", margin: "10px 0", borderRadius: "8px" }}>
              <p><strong>Method:</strong> {PAY_ICONS[selected.paymentMethod] || selected.paymentMethod}</p>
              <p><strong>Total:</strong> Rs.{selected.totalPrice}</p>
              <p><strong>Advance:</strong> Rs.{selected.advance || 0}</p>
              <p><strong>Pending:</strong> Rs.{selected.totalPrice - (selected.advance || 0)}</p>
            </div>

            <p><strong>Change Status:</strong></p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}>
              {allStatuses.map(s => {
                const isActive = selected.status === s;
                return (
                  <button 
                    key={s} 
                    onClick={() => updateStatus(selected, s)}
                    style={{ 
                      padding: "10px", 
                      cursor: "pointer",
                      backgroundColor: isActive ? "#f97316" : "#f3f4f6", 
                      color: isActive ? "#fff" : "#000",
                      border: "none",
                      borderRadius: "8px",
                      fontWeight: "bold"
                    }}
                  >
                    {s}
                  </button>
                );
              })}
            </div>

            <button onClick={() => handleDelete(selected.id)} style={{ marginTop: "20px", color: "red", width: "100%", padding: "10px" }}>🗑️ Delete Booking</button>
          </div>
        )}
      </div>
    </div>
  );
}