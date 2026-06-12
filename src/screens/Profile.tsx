import { useState, useEffect } from "react";
import { auth, db } from "../firebase/firebase";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs, updateDoc, addDoc, orderBy } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

// Aapki doosri files ko import kiya gaya hai (Assuming ye same folder 'screens' mein hain)
import Notifications from "./Notifications";
import Ratings from "./Ratings";

export interface Notif { id: string; title: string; message: string; type: string; read: boolean; createdAt: any; }

function StarRating({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  const labels = ["", "Bekar", "Theek Hai", "Acha", "Bohat Acha", "Zabardast!"];
  return (
    <div style={{ marginBottom: "16px" }}>
      <p style={{ margin: "0 0 8px", fontWeight: "bold", fontSize: "14px", color: "#333" }}>{label}</p>
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        {[1, 2, 3, 4, 5].map(s => (
          <span key={s} onClick={() => onChange(s)} onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)}
            style={{ fontSize: "30px", cursor: "pointer", color: s <= (hover || value) ? "#f59e0b" : "#e5e7eb", transition: "0.2s" }}>
            ★
          </span>
        ))}
        {(hover || value) > 0 && <span style={{ fontSize: "12px", color: "#f97316", fontWeight: "bold", marginLeft: "8px" }}>{labels[hover || value]}</span>}
      </div>
    </div>
  );
}

function RatingModal({ item, userId, onClose }: { item: any; userId: string; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) { alert("Kam az kam 1 star dena zaroori hai!"); return; }
    setSaving(true);
    try {
      await addDoc(collection(db, "Ratings"), {
        orderId: item.id, userId, targetName: item.serviceName || "Product Order",
        rating, comment, type: item.serviceName ? "Service" : "Product", createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, "Bookings", item.id), { rated: true, userRating: rating });
      alert("Feedback ke liye shukriya!");
      onClose();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ backgroundColor: "#fff", borderRadius: "15px", padding: "25px", width: "100%", maxWidth: "400px" }}>
        <h3>Rate your Experience</h3>
        <StarRating label="Over-all Quality" value={rating} onChange={setRating} />
        <textarea placeholder="Apna experience likhein..." value={comment} onChange={(e) => setComment(e.target.value)} 
          style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd", minHeight: "80px", marginBottom: "15px" }} />
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #ddd", cursor: "pointer" }}>Cancel</button>
          <button onClick={handleSubmit} disabled={saving} style={{ flex: 2, padding: "10px", borderRadius: "8px", backgroundColor: "#f97316", color: "#fff", border: "none", fontWeight: "bold", cursor: "pointer" }}>
            {saving ? "Saving..." : "Submit Rating"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any>({});
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("profile");
  const [ratingTarget, setRatingTarget] = useState<any | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Fetch User Data
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.exists()) setUserData(snap.data());
        
        // Fetch Bookings Data
        try {
          const bSnap = await getDocs(query(collection(db, "Bookings"), where("userId", "==", u.uid), orderBy("createdAt", "desc")));
          setBookings(bSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (error) {
          console.error("Error fetching bookings:", error);
        }
      }
    });
    return () => unsub();
  }, []);

  // 🔥 PROFILE PIC UPLOAD LOGIC (Base64 Converter)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData((prev: any) => ({ ...prev, profilePic: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    try {
      await setDoc(doc(db, "users", user.uid), userData, { merge: true });
      alert("Profile updated successfully!");
    } catch (e) { alert("Error updating profile"); }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  if (!user) return <div style={{ textAlign: "center", marginTop: "50px" }}>Loading...</div>;

  return (
    <div style={{ maxWidth: "1000px", margin: "auto", padding: "20px", fontFamily: "sans-serif" }}>
      {ratingTarget && <RatingModal item={ratingTarget} userId={user.uid} onClose={() => setRatingTarget(null)} />}

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        
        {/* Sidebar Menu */}
        <div style={{ width: "250px", background: "#fff", padding: "25px 15px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", alignSelf: "flex-start", display: "flex", flexDirection: "column", alignItems: "center" }}>
          
          {/* 🔥 DYNAMIC PROFILE PICTURE DESIGN */}
          <div style={{ position: "relative", width: "100px", height: "100px", marginBottom: "12px" }}>
            <img 
              src={userData.profilePic || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
              alt="User Profile" 
              style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", border: "3px solid #f97316" }}
            />
            {/* Camera Overlay Icon */}
            <label htmlFor="profile-pic-picker" style={{ position: "absolute", bottom: "0", right: "0", backgroundColor: "#f97316", color: "#fff", width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 5px rgba(0,0,0,0.2)", fontSize: "14px" }}>
              📷
            </label>
            <input 
              type="file" 
              id="profile-pic-picker" 
              accept="image/*" 
              onChange={handleImageChange} 
              style={{ display: "none" }} 
            />
          </div>

          {/* User Full Name underneath picture */}
          <h4 style={{ margin: "5px 0 2px 0", color: "#333", fontSize: "16px", textAlign: "center" }}>
            {userData.firstName ? `${userData.firstName} ${userData.lastName || ""}` : "User Name"}
          </h4>

          {/* 🔥 USER ID TAG DISPLAY */}
          <p style={{ fontSize: "11px", color: "#666", backgroundColor: "#f3f4f6", padding: "4px 10px", borderRadius: "20px", margin: "0 0 20px 0", wordBreak: "break-all", maxWidth: "100%", textAlign: "center" }}>
            🆔 {user.uid}
          </p>
          
          {/* Menu Buttons Block */}
          <div style={{ width: "100%" }}>
            <button onClick={() => setActiveTab("profile")} style={tabBtn(activeTab === "profile")}>👤 Profile</button>
            <button onClick={() => setActiveTab("orders")} style={tabBtn(activeTab === "orders")}>📦 Orders & History</button>
            <button onClick={() => setActiveTab("notifications")} style={tabBtn(activeTab === "notifications")}>🔔 Notifications</button>
            <button onClick={() => setActiveTab("ratings")} style={tabBtn(activeTab === "ratings")}>⭐ My Ratings</button>
            
            <hr style={{ borderTop: "1px solid #eee", margin: "15px 0" }} />
            <button onClick={handleLogout} style={{ ...tabBtn(false), color: "red" }}>🚪 Logout</button>
          </div>
        </div>

        {/* Main Content Area */}
        <div style={{ flex: 1, background: "#fff", padding: "25px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)", minWidth: "300px" }}>
          
          {/* TAB 1: PROFILE */}
          {activeTab === "profile" && (
            <div>
              <h2 style={{ color: "#f97316", marginTop: 0 }}>Personal Information</h2>
              <div style={{ display: "grid", gap: "15px" }}>
                
                <label style={labelStyle}>Email (Read Only)</label>
                <input type="email" value={user.email || ""} disabled style={{ ...inputStyle, backgroundColor: "#f3f4f6" }} />
                
                <div style={{ display: "flex", gap: "15px" }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>First Name</label>
                    <input value={userData.firstName || ""} onChange={(e) => setUserData({ ...userData, firstName: e.target.value })} style={inputStyle} placeholder="First Name" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Last Name</label>
                    <input value={userData.lastName || ""} onChange={(e) => setUserData({ ...userData, lastName: e.target.value })} style={inputStyle} placeholder="Last Name" />
                  </div>
                </div>

                <label style={labelStyle}>Phone Number</label>
                <input type="tel" value={userData.phone || ""} onChange={(e) => setUserData({ ...userData, phone: e.target.value })} style={inputStyle} placeholder="03XXXXXXXXX" />

                <label style={labelStyle}>Home/Delivery Address</label>
                <textarea value={userData.address || ""} onChange={(e) => setUserData({ ...userData, address: e.target.value })} style={{ ...inputStyle, minHeight: "80px" }} placeholder="Enter full address" />
                
                <button onClick={handleUpdateProfile} style={mainBtn}>Update Profile</button>
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS & BOOKINGS */}
          {activeTab === "orders" && (
            <div>
              <h2 style={{ color: "#f97316", marginTop: 0 }}>Your History</h2>
              
              {bookings.length === 0 ? (
                <div style={{ padding: "20px", textAlign: "center", color: "#888", border: "1px dashed #ccc", borderRadius: "10px" }}>
                  <p>Koi history nahi mili ya loading ho rahi hai.</p>
                </div>
              ) : (
                bookings.map(b => (
                  <div key={b.id} style={{ padding: "15px", border: "1px solid #eee", borderRadius: "10px", marginBottom: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <h4 style={{ margin: "0 0 5px 0" }}>{b.serviceName || "Product Order"}</h4>
                      <p style={{ fontSize: "12px", color: "#888", margin: 0 }}>Status: <strong>{b.status || "Pending"}</strong></p>
                    </div>
                    {b.status === "Completed" && !b.rated && (
                      <button onClick={() => setRatingTarget(b)} style={{ cursor: "pointer", color: "#f97316", fontWeight: "bold", background: "#fff7ed", border: "1px solid #f97316", padding: "8px 15px", borderRadius: "8px" }}>
                        ⭐ Rate Now
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div>
              <h2 style={{ color: "#f97316", marginTop: 0 }}>Notifications</h2>
              <Notifications />
            </div>
          )}

          {/* TAB 4: RATINGS */}
          {activeTab === "ratings" && (
            <div>
              <h2 style={{ color: "#f97316", marginTop: 0 }}>My Ratings</h2>
              <Ratings />
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// Styling Objects
const inputStyle = { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", marginTop: "5px", boxSizing: "border-box" as "border-box", fontSize: "14px" };
const labelStyle = { fontSize: "13px", fontWeight: "bold", color: "#555" };
const mainBtn = { backgroundColor: "#f97316", color: "#fff", border: "none", padding: "14px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", marginTop: "10px", fontSize: "15px" };
const tabBtn = (active: boolean) => ({
  width: "100%", padding: "12px 15px", textAlign: "left" as "left", border: "none", borderRadius: "8px", marginBottom: "8px", cursor: "pointer", fontSize: "14px", fontWeight: active ? "bold" : "normal",
  backgroundColor: active ? "#fff7ed" : "transparent", color: active ? "#f97316" : "#555", transition: "0.2s"
});