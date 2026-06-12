import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface RatingItem {
  id: string;
  userId?: string;     
  uid?: string;        
  userName?: string;
  userEmail?: string;
  rating: number;
  message: string;
  createdAt?: any;
}

export default function AdminRatings() {
  const [salonRatings, setSalonRatings] = useState<RatingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRatings = async () => {
      try {
        const snap = await getDocs(collection(db, "Ratings"));
        setSalonRatings(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as RatingItem)));
      } catch (error) {
        console.error("Error fetching ratings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRatings();
  }, []);

  const renderStars = (count: number) => {
    return "⭐".repeat(Math.min(Math.max(count, 1), 5));
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif", maxWidth: "900px", margin: "0 auto" }}>
      
      {/* Header */}
      <div style={{ borderBottom: "2px solid #f97316", paddingBottom: "10px", marginBottom: "25px" }}>
        <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "#1a1a2e" }}>
          ⭐ Customers Ratings & Reviews
        </h1>
        <p style={{ margin: "5px 0 0 0", fontSize: "14px", color: "#6b7280" }}>
          View and manage all service reviews submitted by users.
        </p>
      </div>

      {loading ? (
        <div style={{ padding: "50px", textAlign: "center", color: "#f97316", fontSize: "16px", fontWeight: "bold" }}>
          <div style={{ width: "35px", height: "35px", border: "3px solid #f97316", borderTop: "3px solid transparent", borderRadius: "50%", margin: "0 auto 12px", animation: "spin 1s linear infinite" }} />
          Loading Ratings Data...
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "bold", color: "#1f2937", marginBottom: "5px", display: "flex", alignItems: "center", gap: "8px" }}>
            🏢 Salon Services Feedback ({salonRatings.length})
          </h2>

          {salonRatings.length ? (
            salonRatings.map((item) => {
              const displayUserId = item.userId || item.uid || "N/A";
              
              return (
                <div key={item.id} style={{ backgroundColor: "#fff", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #e5e7eb" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "15px", flexWrap: "wrap" }}>
                    
                    <div style={{ flex: 1 }}>
                      {/* User Name */}
                      <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "bold", color: "#1f2937" }}>
                        👤 {item.userName || "Anonymous Customer"}
                      </h3>
                      
                      {/* User Email */}
                      <p style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#6b7280" }}>
                        ✉️ {item.userEmail || "No Email Provided"}
                      </p>

                      {/* User ID */}
                      <p style={{ margin: 0, fontSize: "12px", color: "#9ca3af", backgroundColor: "#f3f4f6", padding: "4px 8px", borderRadius: "6px", display: "inline-block", fontFamily: "monospace" }}>
                        🆔 ID: {displayUserId}
                      </p>
                    </div>

                    {/* Stars Badges */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "5px" }}>
                      <span style={{ backgroundColor: "#fff7ed", color: "#ea580c", padding: "6px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: "bold", border: "1px solid #ffedd5" }}>
                        {item.rating} Stars
                      </span>
                      <div style={{ fontSize: "14px" }}>{renderStars(item.rating)}</div>
                    </div>

                  </div>

                  {/* Review Message */}
                  <div style={{ marginTop: "12px", padding: "12px", backgroundColor: "#fafafa", borderRadius: "8px", borderLeft: "4px solid #f97316" }}>
                    {/* 🔥 Fixed: 'italic' changed to 'fontStyle: "italic"' */}
                    <p style={{ margin: 0, fontSize: "14px", color: "#4b5563", fontStyle: "italic", lineHeight: "1.5" }}>
                      "{item.message || "No text review left."}"
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ padding: "4px 0" }}>
              <div style={{ padding: "40px", backgroundColor: "#fff", borderRadius: "12px", textAlign: "center", color: "#9ca3af", border: "1px dashed #d1d5db" }}>
                No salon feedback records found.
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}