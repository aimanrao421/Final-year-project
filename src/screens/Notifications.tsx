import { useEffect, useState } from "react";
import { collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { Link } from "react-router-dom";
import { db, auth } from "../firebase/firebase"; // Direct auth use kiya bug se bachne ke liye
import { onAuthStateChanged } from "firebase/auth";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read?: boolean;
  type?: "booking" | "reminder" | "product" | "service" | "offer" | "delivery" | string;
  userId: string;
  createdAt?: any;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async (uid: string) => {
    setLoading(true);
    try {
      // Yeh query aapki apni notifications (uid) AUR sab ke liye announcements ("all") dono ko load karegi
      const q = query(
        collection(db, "Notification"), 
        where("userId", "in", [uid, "all"])
      );
      
      const snap = await getDocs(q);
      const list = snap.docs.map((item) => ({ id: item.id, ...item.data() } as NotificationItem));
      
      // Frontend par sorting takay index ka error na aaye
      list.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.()?.getTime?.() || 0;
        const bTime = b.createdAt?.toDate?.()?.getTime?.() || 0;
        return bTime - aTime;
      });
      
      setNotifications(list);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auth state direct listen ho rahi hai taake login detected rahe
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchNotifications(user.uid);
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "Notification", id), { read: true });
      // State ko refresh kiye bagair direct update kar rahe hain taake loading screen dubara na aaye
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  // Notification ke mutabiq khoobsurat badge (tag) dikhane ke liye helper function
  const getBadgeStyle = (type?: string) => {
    switch (type) {
      case "offer": return { bg: "#fef3c7", text: "#d97706", label: "🎁 Offer" };
      case "product": return { bg: "#e0f2fe", text: "#0369a1", label: "🛍️ New Product" };
      case "service": return { bg: "#f3e8ff", text: "#6b21a8", label: "✨ New Service" };
      case "delivery": return { bg: "#dcfce7", text: "#15803d", label: "📦 Delivery Status" };
      case "reminder": return { bg: "#fee2e2", text: "#b91c1c", label: "⏰ Reminder" };
      default: return { bg: "#ffedd5", text: "#ea580c", label: "📅 Booking" };
    }
  };

  return (
    <div style={{ maxWidth: "768px", margin: "auto", padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px" }}>
        <div>
          <h1 style={{ color: "#f97316", margin: 0, fontSize: "28px" }}>Notifications</h1>
          <p style={{ color: "#666", margin: "5px 0 0 0", fontSize: "14px" }}>Aapki updates, nai offers aur products ki tafseelat yahan hain.</p>
        </div>
        <Link to="/services" style={{ backgroundColor: "#f97316", color: "#fff", padding: "10px 20px", borderRadius: "8px", textDecoration: "none", fontWeight: "bold", fontSize: "14px" }}>
          Book Service
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "30px", color: "#999", background: "#fff", borderRadius: "12px", border: "1px solid #eee" }}>Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", background: "#fff", borderRadius: "12px", border: "1px solid #eee" }}>
          <p style={{ fontSize: "18px", color: "#555", margin: 0, fontWeight: "bold" }}>No notifications yet.</p>
          <p style={{ color: "#888", fontSize: "14px", marginTop: "8px" }}>Jab bhi koi naya update, offer ya booking confirm hogi, yahan show ho jayegi.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          {notifications.map((item) => {
            const badge = getBadgeStyle(item.type);
            return (
              <div key={item.id} style={{ padding: "20px", borderRadius: "12px", border: "1px solid", backgroundColor: item.read ? "#fff" : "#fff7ed", borderColor: item.read ? "#eee" : "#fed7aa", boxShadow: "0 2px 5px rgba(0,0,0,0.02)", display: "flex", justifyContent: "space-between", gap: "15px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
                    <span style={{ backgroundColor: badge.bg, color: badge.text, padding: "3px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: "bold" }}>
                      {badge.label}
                    </span>
                    <h3 style={{ margin: 0, fontSize: "16px", color: "#111" }}>{item.title}</h3>
                  </div>
                  <p style={{ margin: "5px 0", color: "#444", fontSize: "14px", lineHeight: "1.5" }}>{item.message}</p>
                  {item.createdAt && (
                    <p style={{ margin: "10px 0 0 0", fontSize: "11px", color: "#999" }}>
                      {item.createdAt?.toDate?.()?.toLocaleString?.() || "Recently"}
                    </p>
                  )}
                </div>
                {!item.read && (
                  <button onClick={() => markAsRead(item.id)} style={{ alignSelf: "flex-start", backgroundColor: "#fff", border: "1px solid #f97316", color: "#f97316", padding: "6px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "bold", cursor: "pointer", transition: "0.2s" }}>
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}