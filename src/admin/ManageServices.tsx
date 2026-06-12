import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Service {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  duration: string;
  category: string;
}

export default function ManageServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", duration: "", category: "", image: "" });
  const [saving, setSaving] = useState(false);

  // ✅ "Service" - original Firebase collection naam
  const fetchServices = async () => {
    try {
      const snap = await getDocs(collection(db, "Service"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Service));
      setServices(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchServices(); }, []);

  const resetForm = () => {
    setForm({ name: "", description: "", price: "", duration: "", category: "", image: "" });
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (s: Service) => {
    setForm({ name: s.name, description: s.description, price: String(s.price), duration: s.duration, category: s.category, image: s.image });
    setEditing(s);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    await deleteDoc(doc(db, "Service", id));
    fetchServices();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const serviceData = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        duration: form.duration,
        category: form.category,
        image: form.image,
      };
      if (editing) {
        await updateDoc(doc(db, "Service", editing.id), serviceData);
      } else {
        await addDoc(collection(db, "Service"), { ...serviceData, createdAt: serverTimestamp() });
      }
      resetForm();
      fetchServices();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>Manage Services</h1>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          style={{ backgroundColor: "#f97316", color: "#fff", padding: "10px 20px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600" }}
        >
          + Add Service
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "16px", padding: "24px", width: "100%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto" }}>
            <h2 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "16px" }}>{editing ? "Edit Service" : "Add New Service"}</h2>
            <form onSubmit={handleSubmit}>
              {[
                { placeholder: "Service Name", key: "name", type: "text" },
                { placeholder: "Image URL", key: "image", type: "text" },
                { placeholder: "Price (Rs.)", key: "price", type: "number" },
                { placeholder: "Duration (e.g., 60 min)", key: "duration", type: "text" },
                { placeholder: "Category (e.g., Hair, Facial)", key: "category", type: "text" },
              ].map((field) => (
                <input
                  key={field.key}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={form[field.key as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", marginBottom: "12px", border: "1px solid #d1d5db", borderRadius: "8px", outline: "none", boxSizing: "border-box" }}
                  required={field.key === "name"}
                />
              ))}
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                style={{ width: "100%", padding: "10px 14px", marginBottom: "12px", border: "1px solid #d1d5db", borderRadius: "8px", outline: "none", boxSizing: "border-box" }}
              />
              {form.image && (
                <img src={form.image} alt="preview" style={{ width: "80px", height: "80px", objectFit: "cover", borderRadius: "8px", marginBottom: "12px" }} />
              )}
              <div style={{ display: "flex", gap: "12px" }}>
                <button type="submit" disabled={saving} style={{ flex: 1, backgroundColor: "#f97316", color: "#fff", padding: "10px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600" }}>
                  {saving ? "Saving..." : editing ? "Update" : "Add Service"}
                </button>
                <button type="button" onClick={resetForm} style={{ padding: "10px 20px", border: "1px solid #d1d5db", borderRadius: "8px", cursor: "pointer", background: "#fff" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "48px", color: "#9ca3af" }}>Loading...</div>
      ) : services.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px", backgroundColor: "#fff", borderRadius: "12px" }}>
          <p style={{ color: "#9ca3af", fontSize: "18px" }}>No services yet. Click "Add Service" to start.</p>
        </div>
      ) : (
        <div style={{ backgroundColor: "#fff", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflowX: "auto" }}>
          <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f3f4f6" }}>
                {["Image", "Name", "Category", "Price", "Duration", "Actions"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", fontSize: "13px", color: "#6b7280", fontWeight: "600" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} style={{ borderTop: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "12px 16px" }}>
                    <img src={s.image || "https://via.placeholder.com/60"} alt={s.name} style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }} />
                  </td>
                  <td style={{ padding: "12px 16px", fontWeight: "500" }}>{s.name}</td>
                  <td style={{ padding: "12px 16px", color: "#6b7280" }}>{s.category || "—"}</td>
                  <td style={{ padding: "12px 16px", color: "#f97316", fontWeight: "600" }}>Rs. {s.price}</td>
                  <td style={{ padding: "12px 16px", color: "#6b7280" }}>{s.duration || "—"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={() => handleEdit(s)} style={{ backgroundColor: "#dbeafe", color: "#1d4ed8", padding: "4px 12px", borderRadius: "4px", border: "none", cursor: "pointer", fontSize: "13px" }}>Edit</button>
                      <button onClick={() => handleDelete(s.id)} style={{ backgroundColor: "#fee2e2", color: "#dc2626", padding: "4px 12px", borderRadius: "4px", border: "none", cursor: "pointer", fontSize: "13px" }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
