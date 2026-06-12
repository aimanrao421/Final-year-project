import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";

export default function AddUserByAdmin() {
  const [form, setForm]     = useState({ name: "", email: "", password: "", role: "customer", phone: "", speciality: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError]     = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setSuccess(""); setError("");
    try {
      // Create Firebase Auth account
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await updateProfile(cred.user, { displayName: form.name });

      // Save to Firestore
      await setDoc(doc(db, "users", cred.user.uid), {
        uid: cred.user.uid,
        email: form.email,
        displayName: form.name,
        role: form.role,
        phone: form.phone,
        speciality: form.speciality,
        approved: true,   // Admin se add kiya to auto approved
        status: "active",
        createdAt: new Date().toISOString(),
        createdByAdmin: true,
      });

      setSuccess(`✅ ${form.role === "customer" ? "Customer" : "Admin"} account "${form.name}" ban gaya!\nEmail: ${form.email}`);
      setForm({ name: "", email: "", password: "", role: "customer", phone: "", speciality: "" });

    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") setError("❌ Yeh email pehle se registered hai.");
      else if (err.code === "auth/weak-password")   setError("❌ Password kam az kam 6 characters ka hona chahiye.");
      else setError("❌ Error: " + err.message);
    }
    setLoading(false);
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "12px 14px", borderRadius: "10px",
    border: "1.5px solid #e5e7eb", outline: "none",
    fontSize: "14px", boxSizing: "border-box", backgroundColor: "#fafafa",
  };

  const roles = [
    { key: "customer", label: "👤 Customer",  desc: "Services book kar sakta hai", color: "#f97316", bg: "#fff7ed" },
    { key: "admin",    label: "⚙️ Admin",     desc: "Full admin access",           color: "#7c3aed", bg: "#f5f3ff" },
  ];

  return (
    <div style={{ maxWidth: "580px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: "bold", color: "#1f2937", margin: "0 0 4px" }}>➕ Add New User</h1>
        <p style={{ margin: 0, color: "#6b7280", fontSize: "13px" }}>
          Admin ki taraf se naya user account banayein — email verify ki zaroorat nahi
        </p>
      </div>

      {success && (
        <div style={{ backgroundColor: "#d1fae5", border: "1px solid #6ee7b7", borderRadius: "12px", padding: "16px 18px", marginBottom: "20px", whiteSpace: "pre-line", fontSize: "14px", color: "#065f46", fontWeight: "600" }}>
          {success}
        </div>
      )}
      {error && (
        <div style={{ backgroundColor: "#fee2e2", border: "1px solid #fca5a5", borderRadius: "12px", padding: "14px 18px", marginBottom: "20px", fontSize: "14px", color: "#991b1b", fontWeight: "600" }}>
          {error}
        </div>
      )}

      <div style={{ backgroundColor: "#fff", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 10px rgba(0,0,0,.08)" }}>
        <form onSubmit={handleAdd}>

          {/* Role Selection */}
          <div style={{ marginBottom: "20px" }}>
            <p style={{ margin: "0 0 10px", fontSize: "13px", fontWeight: "700", color: "#374151" }}>User Ka Role:</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {roles.map(r => (
                <div key={r.key} onClick={() => setForm({ ...form, role: r.key })}
                  style={{ padding: "14px 12px", borderRadius: "12px", cursor: "pointer", textAlign: "center", border: `2px solid ${form.role === r.key ? r.color : "#e5e7eb"}`, backgroundColor: form.role === r.key ? r.bg : "#fafafa", transition: "all .2s" }}>
                  <p style={{ margin: "0 0 3px", fontWeight: "bold", fontSize: "14px", color: form.role === r.key ? r.color : "#555" }}>{r.label}</p>
                  <p style={{ margin: 0, fontSize: "11px", color: "#888" }}>{r.desc}</p>
                  {form.role === r.key && (
                    <div style={{ width: 20, height: 20, borderRadius: "50%", backgroundColor: r.color, display: "flex", alignItems: "center", justifyContent: "center", margin: "8px auto 0", fontSize: "11px", color: "#fff" }}>✓</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Name */}
          <div style={{ marginBottom: "14px" }}>
            <p style={{ margin: "0 0 6px", fontSize: "12px", fontWeight: "700", color: "#555" }}>Full Name *</p>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="User ka poora naam" style={inp}
              onFocus={e => e.target.style.borderColor="#f97316"} onBlur={e => e.target.style.borderColor="#e5e7eb"} required />
          </div>

          {/* Email */}
          <div style={{ marginBottom: "14px" }}>
            <p style={{ margin: "0 0 6px", fontSize: "12px", fontWeight: "700", color: "#555" }}>Email Address *</p>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="user@example.com" style={inp}
              onFocus={e => e.target.style.borderColor="#f97316"} onBlur={e => e.target.style.borderColor="#e5e7eb"} required />
          </div>

          {/* Password */}
          <div style={{ marginBottom: "14px" }}>
            <p style={{ margin: "0 0 6px", fontSize: "12px", fontWeight: "700", color: "#555" }}>Password * (min 6 chars)</p>
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••" style={inp} minLength={6}
              onFocus={e => e.target.style.borderColor="#f97316"} onBlur={e => e.target.style.borderColor="#e5e7eb"} required />
          </div>

          {/* Phone */}
          <div style={{ marginBottom: "14px" }}>
            <p style={{ margin: "0 0 6px", fontSize: "12px", fontWeight: "700", color: "#555" }}>Phone (optional)</p>
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g,"").slice(0,11) })}
              placeholder="03001234567" inputMode="numeric" maxLength={11} style={{ ...inp, fontFamily:"monospace", letterSpacing:"1px" }}
              onFocus={e => e.target.style.borderColor="#f97316"} onBlur={e => e.target.style.borderColor="#e5e7eb"} />
          </div>

          <button type="submit" disabled={loading}
            style={{ width: "100%", padding: "14px", backgroundColor: loading ? "#9ca3af" : "#f97316", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "bold", fontSize: "15px", cursor: loading ? "not-allowed" : "pointer", boxShadow: loading ? "none" : "0 4px 12px rgba(249,115,22,.35)" }}>
            {loading ? "⏳ Account ban raha hai..." : `➕ ${form.role === "admin" ? "Admin" : "Customer"} Account Banayein`}
          </button>
        </form>
      </div>

      {/* Info */}
      <div style={{ backgroundColor: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: "12px", padding: "16px 18px", marginTop: "16px" }}>
        <p style={{ margin: "0 0 8px", fontWeight: "bold", fontSize: "13px", color: "#0369a1" }}>ℹ️ Admin se add karne ke fayde:</p>
        <ul style={{ margin: 0, padding: "0 0 0 18px", fontSize: "13px", color: "#555", lineHeight: "1.8" }}>
          <li>Email verification ki zaroorat nahi</li>
          <li>Account immediately active hoga</li>
          <li>Role seedha set hoga</li>
          <li>User seedha login kar sakta hai</li>
        </ul>
      </div>
    </div>
  );
}
