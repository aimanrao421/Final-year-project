import { useState } from "react";
import { doc, updateDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface RatingModalProps {
  booking: any;
  userId: string;
  onClose: () => void;
}

export default function RatingModal({ booking, userId, onClose }: RatingModalProps) {
  const [workerRating, setWorkerRating] = useState(0);
  const [salonRating, setSalonRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const StarRow = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
    <div style={{ marginBottom: "16px" }}>
      <p style={{ margin: "0 0 8px", fontWeight: "bold", fontSize: "14px", color: "#333" }}>{label}</p>
      <div style={{ display: "flex", gap: "6px" }}>
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            onClick={() => onChange(star)}
            style={{ fontSize: "32px", cursor: "pointer", transition: "transform 0.1s", color: star <= value ? "#f59e0b" : "#e5e7eb" }}
            onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.2)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
          >
            ★
          </span>
        ))}
        {value > 0 && <span style={{ fontSize: "13px", color: "#f59e0b", alignSelf: "center", fontWeight: "bold" }}>{["", "Bekar", "Theek", "Acha", "Bohat Acha", "Zabardast!"][value]}</span>}
      </div>
    </div>
  );

  const handleSubmit = async () => {
    if (workerRating === 0 || salonRating === 0) { alert("Dono ratings dena zaroori hai!"); return; }
    setSaving(true);
    try {
      // Save rating to Ratings collection
      await addDoc(collection(db, "Ratings"), {
        bookingId: booking.id,
        userId,
        workerName: booking.workerName,
        workerId: booking.workerId,
        serviceName: booking.serviceName,
        workerRating,
        salonRating,
        comment,
        createdAt: serverTimestamp(),
      });

      // Update booking with ratings
      await updateDoc(doc(db, "Bookings", booking.id), {
        workerRating,
        salonRating,
        ratingComment: comment,
        rated: true,
      });

      setDone(true);
    } catch (e) { console.error(e); alert("Error saving rating."); }
    finally { setSaving(false); }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)",
      zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px"
    }}>
      <div style={{ backgroundColor: "#fff", borderRadius: "20px", padding: "28px", width: "100%", maxWidth: "420px", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>

        {done ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: "60px", marginBottom: "14px" }}>🌟</div>
            <h3 style={{ color: "#10b981", margin: "0 0 8px" }}>Shukriya!</h3>
            <p style={{ color: "#666", fontSize: "14px", margin: "0 0 20px" }}>Aapki rating save ho gayi. Aapka feedback hamari team ko behtar banata hai!</p>
            <button onClick={onClose} style={{ backgroundColor: "#f97316", color: "#fff", border: "none", padding: "11px 30px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>
              Done ✓
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ margin: 0, fontSize: "18px" }}>⭐ Rating Dein</h2>
              <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", color: "#9ca3af" }}>✕</button>
            </div>

            <div style={{ backgroundColor: "#f9fafb", borderRadius: "10px", padding: "12px 14px", marginBottom: "18px" }}>
              <p style={{ margin: "0 0 2px", fontWeight: "bold", fontSize: "14px" }}>{booking.serviceName}</p>
              {booking.workerName && <p style={{ margin: 0, fontSize: "13px", color: "#666" }}>👷 Worker: {booking.workerName}</p>}
              <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#888" }}>📅 {booking.bookingDate}</p>
            </div>

            {booking.workerName && (
              <StarRow label={`👷 Worker Rating — ${booking.workerName}`} value={workerRating} onChange={setWorkerRating} />
            )}
            <StarRow label="💇 Salon / Service Rating" value={salonRating} onChange={setSalonRating} />

            <div style={{ marginBottom: "18px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", color: "#333", marginBottom: "6px" }}>💬 Comment (optional)</label>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Aapka experience share karein..."
                rows={3}
                style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #e5e7eb", outline: "none", fontSize: "13px", boxSizing: "border-box", resize: "none" }}
              />
            </div>

            <button onClick={handleSubmit} disabled={saving}
              style={{ width: "100%", padding: "13px", backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: "10px", cursor: saving ? "not-allowed" : "pointer", fontWeight: "bold", fontSize: "15px" }}>
              {saving ? "Saving..." : "⭐ Rating Submit Karein"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
