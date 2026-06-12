import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { signOut, onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";

const navItems = [
  { path: "/admin",                 label: "Dashboard",       icon: "📊" },
  { path: "/admin/bookings",          label: "Bookings",        icon: "📅" },
  { path: "/admin/orders",            label: "Product Orders",  icon: "🛍️" },
  { path: "/admin/users",             label: "Users",           icon: "👥" },
  { path: "/admin/services",          label: "Services",        icon: "💇" },
  { path: "/admin/products",          label: "Products",        icon: "🧴" },
  { path: "/admin/offers",            label: "Offers",          icon: "🎉" },
  { path: "/admin/contacts",          label: "Messages",        icon: "✉️" },
  { path: "/admin/stories",           label: "Stories",         icon: "📖" },
  // 🔥 Added: Yeh line ab aapke sidebar mein Ratings show karegi
  { path: "/admin/ratings",           label: "Ratings",         icon: "⭐" }, 
  { path: "/admin/add-user",          label: "Add User",        icon: "➕" },
];

export default function AdminLayout() {
  const [user, setUser]           = useState<User | null>(null);
  const [adminName, setAdminName] = useState("Admin");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async u => {
      setUser(u);
      if (u) {
        try {
          const snap = await getDoc(doc(db, "users", u.uid));
          if (snap.exists()) {
            const data = snap.data();
            setAdminName(data.displayName || u.email?.split("@")[0] || "Admin");
            if (data.role && data.role !== "admin") { navigate("/login"); return; }
          } else {
            setAdminName(u.displayName || u.email?.split("@")[0] || "Admin");
          }
        } catch {
          setAdminName(u.displayName || "Admin");
        }
      } else {
        navigate("/admin-login");
      }
      setAuthChecked(true);
    });
    return () => unsub();
  }, [navigate]);

  if (!authChecked) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#1a1a2e" }}>
      <div style={{ textAlign: "center", color: "#fff" }}>
        <div style={{ width: 48, height: 48, border: "4px solid #f97316", borderTop: "4px solid transparent", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
        <p>Loading...</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  );

  if (!user) return null;

  const isActive = (p: string) => location.pathname === p;

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Arial, sans-serif" }}>

      {/* Sidebar */}
      <aside style={{ width: sidebarOpen ? "240px" : "0px", backgroundColor: "#1a1a2e", color: "#fff", transition: "width 0.3s", overflow: "hidden", flexShrink: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ width: "240px", display: "flex", flexDirection: "column", height: "100%" }}>

          {/* Logo */}
          <div style={{ padding: "18px 18px 14px", borderBottom: "1px solid rgba(255,255,255,.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <div style={{ width: 38, height: 38, borderRadius: "10px", background: "linear-gradient(135deg,#f97316,#ea580c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>⚙️</div>
              <div>
                <p style={{ margin: 0, fontWeight: "bold", color: "#f97316", fontSize: "15px" }}>Parisa Admin</p>
                <p style={{ margin: 0, fontSize: "11px", color: "rgba(255,255,255,.45)" }}>Management Panel</p>
              </div>
            </div>
            <div style={{ backgroundColor: "rgba(249,115,22,.15)", borderRadius: "8px", padding: "8px 12px" }}>
              <p style={{ margin: 0, fontSize: "12px", color: "#fb923c", fontWeight: "bold" }}>👤 {adminName}</p>
              <p style={{ margin: "2px 0 0", fontSize: "11px", color: "rgba(255,255,255,.35)" }}>{user.email}</p>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ padding: "10px 0", flex: 1, overflowY: "auto" }}>
            {navItems.map(item => (
              <Link key={item.path} to={item.path}
                style={{
                  display: "flex", alignItems: "center", gap: "11px",
                  padding: "11px 18px", textDecoration: "none", fontSize: "13px", fontWeight: "500",
                  color: isActive(item.path) ? "#fff" : "rgba(255,255,255,.55)",
                  backgroundColor: isActive(item.path) ? "#f97316" : "transparent",
                  borderRadius: isActive(item.path) ? "0 22px 22px 0" : "0",
                  marginRight: isActive(item.path) ? "12px" : "0",
                  transition: "all .2s",
                }}>
                <span style={{ fontSize: "15px" }}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Bottom */}
          <div style={{ padding: "14px 18px", borderTop: "1px solid rgba(255,255,255,.1)" }}>
            <Link to="/" style={{ display: "block", color: "rgba(255,255,255,.4)", textDecoration: "none", fontSize: "12px", marginBottom: "10px" }}>← Main Site</Link>
            <button onClick={async () => { await signOut(auth); navigate("/admin-login"); }}
              style={{ width: "100%", padding: "10px", backgroundColor: "#dc2626", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" }}>
              🚪 Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: "#f3f4f6", overflow: "auto" }}>
        <div style={{ backgroundColor: "#fff", padding: "12px 20px", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", gap: "15px", position: "sticky", top: 0, zIndex: 10 }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ background: "none", border: "1px solid #e5e7eb", padding: "7px 10px", borderRadius: "8px", cursor: "pointer", fontSize: "16px" }}>
            {sidebarOpen ? "◀" : "▶"}
          </button>
          <div>
            <h2 style={{ margin: 0, fontSize: "16px", fontWeight: "bold", color: "#1f2937" }}>
              {navItems.find(n => n.path === location.pathname)?.label || "Admin Panel"}
            </h2>
          </div>
        </div>
        <div style={{ padding: "24px", flex: 1 }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}