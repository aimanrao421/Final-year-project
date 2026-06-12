import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Message {
  id: string;
  fullName: string;
  issueType: string;
  subject: string;
  message: string;
  contactMethod: string;
  timestamp: any;
}

export default function AdminContacts() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Message | null>(null);

  const fetchMessages = async () => {
    try {
      // ✅ "contactMessages" - original Firebase collection
      const q = query(collection(db, "contactMessages"), orderBy("timestamp", "desc"));
      const snap = await getDocs(q);
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
    } catch {
      // Try without orderBy if no index
      try {
        const snap = await getDocs(collection(db, "contactMessages"));
        setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
      } catch (e) { console.error(e); }
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchMessages(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    await deleteDoc(doc(db, "contactMessages", id));
    fetchMessages();
    if (selected?.id === id) setSelected(null);
  };

  const issueColors: Record<string, string> = {
    Complaint: "#ef4444", Suggestion: "#3b82f6",
    "Bug Report": "#f59e0b", "Feature Request": "#8b5cf6", Other: "#6b7280"
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>
          ✉️ Customer Messages
          {messages.length > 0 && (
            <span style={{ marginLeft: "10px", backgroundColor: "#f97316", color: "#fff", fontSize: "13px", padding: "2px 10px", borderRadius: "20px" }}>
              {messages.length}
            </span>
          )}
        </h1>
        <button onClick={fetchMessages} style={{ padding: "8px 16px", border: "1px solid #d1d5db", borderRadius: "8px", cursor: "pointer", background: "#fff", fontSize: "13px" }}>
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#9ca3af" }}>Loading messages...</div>
      ) : messages.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", backgroundColor: "#fff", borderRadius: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>📭</div>
          <p style={{ color: "#9ca3af", fontSize: "18px" }}>Abhi koi message nahi.</p>
          <p style={{ color: "#d1d5db", fontSize: "14px" }}>Jab customers Contact Us form submit karein ge, messages yahan dikhenge.</p>
        </div>
      ) : (
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>

          {/* Messages List */}
          <div style={{ flex: 1, minWidth: "280px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {messages.map(msg => (
              <div
                key={msg.id}
                onClick={() => setSelected(msg)}
                style={{
                  backgroundColor: "#fff", borderRadius: "12px", padding: "16px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)", cursor: "pointer",
                  border: `2px solid ${selected?.id === msg.id ? "#f97316" : "transparent"}`,
                  transition: "border 0.2s"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <div style={{
                        width: "34px", height: "34px", borderRadius: "50%",
                        backgroundColor: "#fff7ed", display: "flex", alignItems: "center",
                        justifyContent: "center", fontWeight: "bold", color: "#f97316", fontSize: "14px", flexShrink: 0
                      }}>
                        {(msg.fullName || "?").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: "bold", fontSize: "14px", color: "#1f2937" }}>{msg.fullName || "Unknown"}</p>
                        <p style={{ margin: 0, fontSize: "12px", color: "#9ca3af" }}>{msg.contactMethod} • {msg.timestamp?.toDate?.()?.toLocaleDateString() || "Recently"}</p>
                      </div>
                    </div>
                    <p style={{ margin: "6px 0 4px", fontSize: "13px", fontWeight: "600", color: "#374151" }}>{msg.subject}</p>
                    <span style={{
                      display: "inline-block", padding: "2px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold",
                      backgroundColor: `${issueColors[msg.issueType] || "#6b7280"}15`,
                      color: issueColors[msg.issueType] || "#6b7280"
                    }}>{msg.issueType}</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", fontSize: "16px", padding: "4px", flexShrink: 0 }}
                  >🗑️</button>
                </div>
              </div>
            ))}
          </div>

          {/* Message Detail */}
          {selected && (
            <div style={{ flex: 1.5, minWidth: "300px" }}>
              <div style={{ backgroundColor: "#fff", borderRadius: "16px", padding: "25px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", position: "sticky", top: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h2 style={{ margin: 0, fontSize: "18px", color: "#1f2937" }}>Message Detail</h2>
                  <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "20px" }}>✕</button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", paddingBottom: "20px", borderBottom: "1px solid #f3f4f6" }}>
                  <div style={{ width: "50px", height: "50px", borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#f97316", fontSize: "20px" }}>
                    {(selected.fullName || "?").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: "bold", fontSize: "16px" }}>{selected.fullName}</p>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#6b7280" }}>Contact via: <strong>{selected.contactMethod}</strong></p>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#9ca3af" }}>{selected.timestamp?.toDate?.()?.toLocaleString() || "Recently"}</p>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                  <div style={{ backgroundColor: "#f9fafb", borderRadius: "8px", padding: "12px" }}>
                    <p style={{ margin: 0, fontSize: "11px", color: "#9ca3af", fontWeight: "bold" }}>ISSUE TYPE</p>
                    <p style={{ margin: "4px 0 0", fontSize: "14px", fontWeight: "600", color: issueColors[selected.issueType] || "#374151" }}>{selected.issueType}</p>
                  </div>
                  <div style={{ backgroundColor: "#f9fafb", borderRadius: "8px", padding: "12px" }}>
                    <p style={{ margin: 0, fontSize: "11px", color: "#9ca3af", fontWeight: "bold" }}>CONTACT METHOD</p>
                    <p style={{ margin: "4px 0 0", fontSize: "14px", fontWeight: "600", color: "#374151" }}>{selected.contactMethod}</p>
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <p style={{ margin: "0 0 6px", fontSize: "12px", color: "#9ca3af", fontWeight: "bold" }}>SUBJECT</p>
                  <p style={{ margin: 0, fontSize: "15px", fontWeight: "600", color: "#1f2937" }}>{selected.subject}</p>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <p style={{ margin: "0 0 6px", fontSize: "12px", color: "#9ca3af", fontWeight: "bold" }}>MESSAGE</p>
                  <div style={{ backgroundColor: "#f9fafb", borderRadius: "10px", padding: "15px", fontSize: "14px", color: "#374151", lineHeight: "1.7" }}>
                    {selected.message}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <a
                    href={`mailto:${selected.fullName}?subject=Re: ${selected.subject}`}
                    style={{ flex: 1, padding: "10px", backgroundColor: "#f97316", color: "#fff", borderRadius: "8px", textAlign: "center", textDecoration: "none", fontWeight: "bold", fontSize: "13px" }}
                  >
                    📧 Reply via Email
                  </a>
                  <button
                    onClick={() => handleDelete(selected.id)}
                    style={{ padding: "10px 16px", backgroundColor: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" }}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
