import { useState } from "react";
import { db } from "../firebase/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function Contact() {
  const [formData, setFormData] = useState({
    fullName: "", issueType: "", subject: "", message: "", contactMethod: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, "contactMessages"), {
        ...formData,
        timestamp: serverTimestamp()
      });
      alert("Message Sent! Hamari team jald aap se rabta karegi.");
      setFormData({ fullName: "", issueType: "", subject: "", message: "", contactMethod: "" });
    } catch (error: any) {
      alert("Error: " + error.message);
    }
    setLoading(false);
  };

  const inputStyle: React.CSSProperties = {
    padding: "12px", borderRadius: "8px",
    border: "1px solid #ddd", outline: "none",
    fontSize: "15px", width: "100%", boxSizing: "border-box"
  };

  return (
    <div style={{ maxWidth: "1000px", margin: "40px auto", padding: "0 20px", fontFamily: "Arial, sans-serif" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1 style={{ color: "#f97316", fontSize: "28px", marginBottom: "10px" }}>Contact Us</h1>
        <p style={{ color: "#666", lineHeight: "1.6", maxWidth: "600px", margin: "0 auto" }}>
          Have questions? Please send our friendly support team a message via our handy contact form.
          Your feedback helps us work better for you.
        </p>
      </div>

      {/* Main Layout */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "40px" }}>

        {/* LEFT: Form */}
        <form onSubmit={handleSubmit} style={{ flex: 2, minWidth: "300px", display: "flex", flexDirection: "column", gap: "15px" }}>

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label style={{ fontWeight: "bold", fontSize: "14px" }}>Full Name</label>
            <input
              type="text" required style={inputStyle}
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label style={{ fontWeight: "bold", fontSize: "14px" }}>Nature of the Issue?</label>
            <select
              required style={inputStyle}
              value={formData.issueType}
              onChange={(e) => setFormData({ ...formData, issueType: e.target.value })}
            >
              <option value="">—Please choose an option—</option>
              <option value="Suggestion">Suggestion</option>
              <option value="Bug Report">Bug Report</option>
              <option value="Complaint">Complaint</option>
              <option value="Feature Request">Feature Request</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label style={{ fontWeight: "bold", fontSize: "14px" }}>Subject</label>
            <input
              type="text" required style={inputStyle}
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label style={{ fontWeight: "bold", fontSize: "14px" }}>Message</label>
            <textarea
              required style={{ ...inputStyle, height: "120px", resize: "vertical" }}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label style={{ fontWeight: "bold", fontSize: "14px" }}>How would you like to be contacted?</label>
            <select
              required style={inputStyle}
              value={formData.contactMethod}
              onChange={(e) => setFormData({ ...formData, contactMethod: e.target.value })}
            >
              <option value="">—Please choose an option—</option>
              <option value="Email">Email</option>
              <option value="Phone">Phone</option>
              <option value="WhatsApp">WhatsApp</option>
            </select>
          </div>

          <p style={{ fontSize: "12px", color: "#666", margin: 0 }}>All fields are mandatory!</p>

          <button
            disabled={loading} type="submit"
            style={{
              background: "#f97316", color: "#fff", border: "none",
              padding: "16px", borderRadius: "8px", cursor: "pointer",
              fontWeight: "bold", fontSize: "16px", width: "100%"
            }}
          >
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>

        {/* RIGHT: Info Cards */}
        <div style={{ flex: 1, minWidth: "250px", display: "flex", flexDirection: "column", gap: "20px" }}>
          {[
            { title: "Visit Us", content: "Parisa Salon, Super Chowk,\nLodhran City, Punjab.", colored: false },
            { title: "Call or WhatsApp", content: "+92 320 8704437", colored: true },
            { title: "Email Support", content: "aimanrao421@gmail.com", colored: false },
          ].map((card, i) => (
            <div key={i} style={{
              padding: "20px", background: "#fff5ed",
              borderRadius: "12px", borderLeft: "5px solid #f97316"
            }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "16px", color: "#333" }}>{card.title}</h3>
              <p style={{
                margin: 0, fontSize: "15px",
                color: card.colored ? "#f97316" : "#555",
                fontWeight: card.colored ? "bold" : "normal",
                whiteSpace: "pre-line"
              }}>{card.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
