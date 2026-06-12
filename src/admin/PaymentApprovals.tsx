import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Booking {
  id: string;
  bookingRef?: string;
  userId: string;
  userName: string;
  userPhone: string;
  serviceName: string;
  subService?: string;
  bookingDate: string;
  bookingTime: string;
  totalPrice: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentScreenshot?: string;
  status: string;
}

const sendNotification = async (userId: string, title: string, message: string, type: string) => {
  try { await addDoc(collection(db, "Notification"), { userId, title, message, type, read: false, createdAt: serverTimestamp() }); }
  catch { /* */ }
};

export default function PaymentApprovals() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"pending" | "approved" | "all">("pending");
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 4000); };

  const fetchBookings = async () => {
    try {
      const snap = await getDocs(collection(db, "Bookings"));
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking));
      data.sort((a, b) => (b as any).createdAt?.seconds - (a as any).createdAt?.seconds);
      setBookings(data.filter(b => b.paymentMethod !== "cod" || b.paymentStatus?.includes("Pending") || b.paymentStatus?.includes("Advance")));
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchBookings(); }, []);

  const approvePayment = async (booking: Booking) => {
    await updateDoc(doc(db, "Bookings", booking.id), {
      paymentStatus: "Payment Approved ✅",
      status: booking.status === "Pending" ? "Confirmed" : booking.status,
    });
    if (booking.userId) {
      await sendNotification(booking.userId, "✅ Payment Approve Ho Gayi!", `Aapki payment approve ho gayi!\n\n📋 ${booking.serviceName}\n💰 Total: ${booking.totalPrice?.toLocaleString()}\n💳 ${booking.paymentMethod?.toUpperCase()}\n\nAb aapki booking confirm hai. Worker assign ki jayegi. 🙏`, "PaymentApproved");
    }
    showToast("✅ Payment approved! User ko notification bheji gayi.");
    fetchBookings();
  };

  const rejectPayment = async (booking: Booking) => {
    const reason = prompt("Rejection reason (user ko batayein):", "Payment screenshot clear nahi hai, dobara bhejein.");
    if (!reason) return;
    await updateDoc(doc(db, "Bookings", booking.id), { paymentStatus: "Payment Rejected ❌" });
    if (booking.userId) {
      await sendNotification(booking.userId, "❌ Payment Reject Ho Gayi", `Aapki payment reject ho gayi.\n\n📋 ${booking.serviceName}\nWajah: ${reason}\n\nDobara payment karein: 0320-8704437\nKisi masle ke liye: 0320-8704437`, "PaymentRejected");
    }
    showToast("❌ Payment rejected. User ko notification bheji gayi.");
    fetchBookings();
  };

  const pending  = bookings.filter(b => b.paymentStatus?.includes("Pending") || b.paymentStatus?.includes("Advance"));
  const approved = bookings.filter(b => b.paymentStatus?.includes("Approved"));
  const list = tab === "pending" ? pending : tab === "approved" ? approved : bookings;

  const payIcon: Record<string, string> = { cod: "💵", jazzcash: "📱", easypaisa: "📱", bank: "🏦" };

  const statusColor = (ps: string) => {
    if (ps?.includes("Approved")) return { bg: "#d1fae5", color: "#059669" };
    if (ps?.includes("Rejected")) return { bg: "#fee2e2", color: "#dc2626" };
    return { bg: "#fef9c3", color: "#854d0e" };
  };

  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: "bold", color: "#1f2937", margin: "0 0 4px" }}>💰 Payment Approvals</h1>
        <p style={{ margin: 0, color: "#6b7280", fontSize: "13px" }}>Online payments verify karein — status tabhi change hoga jab approve karein</p>
      </div>

      {toast && (
        <div style={{ backgroundColor: "#d1fae5", border: "1px solid #6ee7b7", borderRadius: "10px", padding: "12px 16px", marginBottom: "14px", fontSize: "13px", color: "#065f46", fontWeight: "600" }}>
          🔔 {toast}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {[
          { key: "pending", label: `⏳ Pending (${pending.length})`, color: "#f59e0b" },
          { key: "approved", label: `✅ Approved (${approved.length})`, color: "#10b981" },
          { key: "all", label: `📋 All (${bookings.length})`, color: "#6b7280" },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            style={{ padding: "9px 18px", border: "none", borderRadius: "20px", cursor: "pointer", fontWeight: "600", fontSize: "12px", backgroundColor: tab === t.key ? t.color : "#f3f4f6", color: tab === t.key ? "#fff" : "#555" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Info for pending */}
      {tab === "pending" && pending.length > 0 && (
        <div style={{ backgroundColor: "#fef9c3", border: "1px solid #fde68a", borderRadius: "12px", padding: "14px 18px", marginBottom: "18px" }}>
          <p style={{ margin: 0, fontSize: "13px", color: "#854d0e", fontWeight: "600" }}>
            ⚠️ {pending.length} payment(s) pending — inhe verify karein. Approve karne ke baad hi booking "Confirmed" hogi aur user ko notification jayegi.
          </p>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}>Loading...</div>
      ) : list.length === 0 ? (
        <div style={{ textAlign: "center", padding: "50px", backgroundColor: "#fff", borderRadius: "12px" }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>💳</div>
          <p style={{ color: "#9ca3af", fontSize: "16px" }}>Koi payment nahi mili.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {list.map(b => {
            const ps = statusColor(b.paymentStatus);
            const isPending = b.paymentStatus?.includes("Pending") || b.paymentStatus?.includes("Advance");
            return (
              <div key={b.id} style={{ backgroundColor: "#fff", borderRadius: "14px", padding: "18px 20px", boxShadow: "0 2px 8px rgba(0,0,0,.07)", border: `1px solid ${isPending ? "#fde68a" : "#e5e7eb"}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                      <span style={{ fontSize: "20px" }}>{payIcon[b.paymentMethod] || "💳"}</span>
                      <div>
                        <p style={{ margin: 0, fontWeight: "bold", fontSize: "15px" }}>{b.userName}</p>
                        <p style={{ margin: "1px 0 0", fontSize: "12px", color: "#6b7280" }}>📞 {b.userPhone} | #{b.bookingRef || b.id.slice(0, 8)}</p>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", fontSize: "13px", color: "#555", marginBottom: "10px" }}>
                      <p style={{ margin: 0 }}>📋 {b.serviceName}</p>
                      <p style={{ margin: 0 }}>📅 {b.bookingDate} ⏰ {b.bookingTime}</p>
                      <p style={{ margin: 0, fontWeight: "bold", color: "#f97316" }}>💰 {b.totalPrice?.toLocaleString()} PKR</p>
                      <p style={{ margin: 0 }}>{payIcon[b.paymentMethod]} {b.paymentMethod?.toUpperCase()}</p>
                    </div>

                    <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold", backgroundColor: ps.bg, color: ps.color }}>
                      {b.paymentStatus}
                    </span>
                  </div>

                  {isPending && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={() => approvePayment(b)}
                        style={{ padding: "10px 18px", backgroundColor: "#10b981", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" }}>
                        ✅ Approve
                      </button>
                      <button onClick={() => rejectPayment(b)}
                        style={{ padding: "10px 18px", backgroundColor: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" }}>
                        ❌ Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
