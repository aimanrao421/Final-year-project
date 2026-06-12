import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Offer { 
  id: string; 
  title: string; 
  description: string; 
  code: string; 
  discountType: "percentage" | "fixed"; 
  discountValue: number;
  validUntil: string; 
  image: string; 
  color: string; 
}

const colors = ["#FF6B35", "#ec4899", "#8b5cf6", "#10b981", "#f59e0b", "#3b82f6", "#ef4444"];

export default function ManageOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [saving, setSaving] = useState(false);

  // Form State
  const [form, setForm] = useState({ 
    title: "", 
    description: "", 
    code: "", 
    discountType: "percentage" as "percentage" | "fixed", 
    discountValue: 0, 
    validUntil: "", 
    image: "", 
    color: "#FF6B35" 
  });

  const fetch = async () => {
    try { 
      const snap = await getDocs(collection(db, "Offers")); 
      setOffers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Offer))); 
    }
    catch (e) { console.error(e); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const reset = () => { 
    setForm({ title: "", description: "", code: "", discountType: "percentage", discountValue: 0, validUntil: "", image: "", color: "#FF6B35" }); 
    setEditing(null); 
    setShowForm(false); 
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setSaving(true);
    try {
      const data = { 
        ...form, 
        code: form.code.toUpperCase(), // Hamesha bade huroof mein save karein
        createdAt: serverTimestamp() 
      };

      if (editing) { 
        await updateDoc(doc(db, "Offers", editing.id), data); 
      }
      else { 
        await addDoc(collection(db, "Offers"), data); 
      }
      reset(); 
      fetch();
    } catch (e) { console.error(e); } 
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => { 
    if (!confirm("Delete this offer?")) return; 
    await deleteDoc(doc(db, "Offers", id)); 
    fetch(); 
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "bold" }}>📢 Manage Offers</h1>
        <button onClick={() => { reset(); setShowForm(true); }} style={btnMain}>+ Add Offer</button>
      </div>

      {showForm && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <h2 style={{ marginBottom: "16px" }}>{editing ? "Edit Offer" : "Add New Offer"}</h2>
            <form onSubmit={handleSubmit}>
              <input placeholder="Offer Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} required />
              <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ ...inputStyle, height: "60px" }} />
              
              <div style={{ display: "flex", gap: "10px" }}>
                <input placeholder="Promo Code (e.g. SAVE10)" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} style={inputStyle} />
                <select value={form.discountType} onChange={e => setForm({ ...form, discountType: e.target.value as any })} style={inputStyle}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (Rs)</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <input type="number" placeholder="Value (e.g. 10 or 500)" value={form.discountValue} onChange={e => setForm({ ...form, discountValue: +e.target.value })} style={inputStyle} />
                <input type="date" value={form.validUntil} onChange={e => setForm({ ...form, validUntil: e.target.value })} style={inputStyle} />
              </div>

              <input placeholder="Image URL" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} style={inputStyle} />

              <div style={{ marginBottom: "16px" }}>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "#555" }}>Card Color:</label>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                  {colors.map(c => (
                    <button key={c} type="button" onClick={() => setForm({ ...form, color: c })} style={{ width: "30px", height: "30px", borderRadius: "50%", backgroundColor: c, border: form.color === c ? "3px solid #333" : "none", cursor: "pointer" }} />
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button type="submit" disabled={saving} style={{ ...btnMain, flex: 1 }}>{saving ? "Saving..." : "Save Offer"}</button>
                <button type="button" onClick={reset} style={{ ...btnMain, backgroundColor: "#ccc" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div style={{ textAlign: "center", padding: "50px" }}>Loading...</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
          {offers.map(o => (
            <div key={o.id} style={{ backgroundColor: "#fff", borderRadius: "12px", overflow: "hidden", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", borderTop: `6px solid ${o.color}` }}>
              <div style={{ padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                  <span style={{ fontWeight: "bold", color: o.color, backgroundColor: `${o.color}15`, padding: "4px 10px", borderRadius: "6px" }}>
                    {o.discountType === "percentage" ? `${o.discountValue}% OFF` : `Rs.${o.discountValue} OFF`}
                  </span>
                  <span style={{ fontWeight: "bold", color: "#555" }}>CODE: {o.code}</span>
                </div>
                <h3 style={{ margin: "0 0 8px" }}>{o.title}</h3>
                <p style={{ fontSize: "13px", color: "#666" }}>{o.description}</p>
                <p style={{ fontSize: "11px", color: "#999", marginTop: "10px" }}>📅 Valid: {o.validUntil || "Lifetime"}</p>
                <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                  <button onClick={() => { setEditing(o); setForm({ ...o }); setShowForm(true); }} style={btnEdit}>Edit</button>
                  <button onClick={() => handleDelete(o.id)} style={btnDel}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Inline Styles
const modalOverlay: any = { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" };
const modalContent: any = { backgroundColor: "#fff", padding: "24px", borderRadius: "16px", width: "100%", maxWidth: "450px" };
const inputStyle: any = { width: "100%", padding: "12px", marginBottom: "12px", border: "1px solid #ddd", borderRadius: "8px", boxSizing: "border-box" };
const btnMain: any = { backgroundColor: "#f97316", color: "#fff", border: "none", padding: "12px 20px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" };
const btnEdit: any = { flex: 1, padding: "8px", backgroundColor: "#dbeafe", color: "#1e40af", border: "none", borderRadius: "6px", cursor: "pointer" };
const btnDel: any = { flex: 1, padding: "8px", backgroundColor: "#fee2e2", color: "#b91c1c", border: "none", borderRadius: "6px", cursor: "pointer" };