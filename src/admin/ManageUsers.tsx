import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  phone?: string;
  createdAt?: string;
}

export default function ManageUsers() {
  const [users,   setUsers]   = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [selUser, setSelUser] = useState<AppUser | null>(null);
  const [bookingCounts, setBC] = useState<Record<string, number>>({});
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const fetchUsers = async () => {
    try {
      const snap = await getDocs(collection(db, "users"));
      const data = snap.docs.map(d => ({ uid: d.id, ...d.data() } as AppUser));
      setUsers(data);

      // Count bookings per user
      try {
        const bSnap = await getDocs(collection(db, "Bookings"));
        const counts: Record<string, number> = {};
        bSnap.docs.forEach(d => {
          const uid = (d.data() as any).userId;
          if (uid) counts[uid] = (counts[uid] || 0) + 1;
        });
        setBC(counts);
      } catch { /* */ }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const deleteUser = async (uid: string, name: string) => {
    if (!confirm(`"${name}" ko delete karein?`)) return;
    try {
      await deleteDoc(doc(db, "users", uid));
      showToast(`✅ "${name}" delete ho gaya.`);
      setSelUser(null);
      fetchUsers();
    } catch (e: any) { showToast("❌ Error: " + e.message); }
  };

  const filtered = users.filter(u =>
    !search ||
    u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  const roleColor: Record<string, { bg: string; color: string }> = {
    admin:    { bg: "#ede9fe", color: "#5b21b6" },
    customer: { bg: "#fff7ed", color: "#c2410c" },
    worker:   { bg: "#dbeafe", color: "#1e40af" },
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif" }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, backgroundColor: "#1f2937", color: "#fff", padding: "12px 20px", borderRadius: 12, fontSize: 13, fontWeight: "600", boxShadow: "0 8px 25px rgba(0,0,0,.3)" }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: "bold", color: "#1f2937", margin: "0 0 3px" }}>👥 All Users</h1>
          <p style={{ margin: 0, color: "#6b7280", fontSize: 12 }}>Total: {users.length} users</p>
        </div>
        <input
          placeholder="🔍 Name, email ya phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: "9px 14px", border: "1px solid #e5e7eb", borderRadius: 10, outline: "none", fontSize: 13, width: 220 }}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: "#9ca3af" }}>Loading...</div>
      ) : (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>

          {/* Users List */}
          <div style={{ flex: 1, minWidth: 280, display: "flex", flexDirection: "column", gap: 8 }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, backgroundColor: "#fff", borderRadius: 12 }}>
                <p style={{ color: "#9ca3af" }}>Koi user nahi mila.</p>
              </div>
            ) : filtered.map(u => (
              <div key={u.uid}
                onClick={() => setSelUser(selUser?.uid === u.uid ? null : u)}
                style={{ backgroundColor: "#fff", borderRadius: 12, padding: "13px 15px", boxShadow: "0 1px 5px rgba(0,0,0,.07)", cursor: "pointer", border: `2px solid ${selUser?.uid === u.uid ? "#f97316" : "transparent"}`, transition: "border .2s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {/* Avatar */}
                    <div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#f97316", fontSize: 16, flexShrink: 0 }}>
                      {(u.displayName || u.email || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ margin: "0 0 2px", fontWeight: "bold", fontSize: 14, color: "#1f2937" }}>{u.displayName || "—"}</p>
                      <p style={{ margin: "0 0 1px", fontSize: 11, color: "#6b7280" }}>{u.email}</p>
                      {u.phone && <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>📞 {u.phone}</p>}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <span style={{ display: "block", padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: "bold", backgroundColor: (roleColor[u.role] || roleColor.customer).bg, color: (roleColor[u.role] || roleColor.customer).color, marginBottom: 3 }}>
                      {u.role || "customer"}
                    </span>
                    <p style={{ margin: 0, fontSize: 10, color: "#9ca3af" }}>{bookingCounts[u.uid] || 0} bookings</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* User Detail Panel */}
          {selUser && (
            <div style={{ flex: 1, minWidth: 280 }}>
              <div style={{ backgroundColor: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 4px 15px rgba(0,0,0,.08)", position: "sticky", top: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: "bold" }}>User Detail</h3>
                  <button onClick={() => setSelUser(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#9ca3af" }}>✕</button>
                </div>

                {/* User Info */}
                <div style={{ backgroundColor: "#f9fafb", borderRadius: 12, padding: 16, marginBottom: 14, textAlign: "center" }}>
                  <div style={{ width: 60, height: 60, borderRadius: "50%", backgroundColor: "#f97316", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 24, fontWeight: "bold", margin: "0 auto 10px" }}>
                    {(selUser.displayName || selUser.email || "U").charAt(0).toUpperCase()}
                  </div>
                  <h3 style={{ margin: "0 0 4px", fontSize: 16 }}>{selUser.displayName || "—"}</h3>
                  <p style={{ margin: "0 0 3px", fontSize: 13, color: "#6b7280" }}>✉️ {selUser.email}</p>
                  {selUser.phone && (
                    <p style={{ margin: "0 0 5px", fontSize: 13, color: "#555" }}>
                      📞 <a href={`tel:${selUser.phone}`} style={{ color: "#f97316", fontWeight: "bold", textDecoration: "none" }}>{selUser.phone}</a>
                    </p>
                  )}
                  <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: 20, fontSize: 12, fontWeight: "bold", backgroundColor: (roleColor[selUser.role] || roleColor.customer).bg, color: (roleColor[selUser.role] || roleColor.customer).color }}>
                    {selUser.role || "customer"}
                  </span>
                  <p style={{ margin: "6px 0 0", fontSize: 11, color: "#9ca3af" }}>
                    Joined: {selUser.createdAt?.slice(0, 10) || "—"}
                  </p>
                </div>

                {/* Stats */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
                  <div style={{ backgroundColor: "#fff7ed", borderRadius: 10, padding: "10px", textAlign: "center" }}>
                    <p style={{ margin: 0, fontSize: 10, color: "#888" }}>Bookings</p>
                    <p style={{ margin: 0, fontWeight: "bold", color: "#f97316", fontSize: 20 }}>{bookingCounts[selUser.uid] || 0}</p>
                  </div>
                  <div style={{ backgroundColor: "#f0fdf4", borderRadius: 10, padding: "10px", textAlign: "center" }}>
                    <p style={{ margin: 0, fontSize: 10, color: "#888" }}>Role</p>
                    <p style={{ margin: 0, fontWeight: "bold", color: "#059669", fontSize: 13 }}>{selUser.role}</p>
                  </div>
                </div>

                {/* ✅ Delete only — NO role change */}
                <button
                  onClick={() => deleteUser(selUser.uid, selUser.displayName || selUser.email)}
                  style={{ width: "100%", padding: 11, backgroundColor: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: "bold", fontSize: 13, transition: "background .2s" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#fecaca")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#fee2e2")}
                >
                  🗑️ Is User Ko Delete Karein
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
