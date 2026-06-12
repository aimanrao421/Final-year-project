import { useEffect, useState } from "react";
import { collection, onSnapshot, writeBatch, doc, addDoc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface Slot {
  id: string;
  date: string;
  time: string;
  label: string;
  available: boolean;
  maxBookings: number;
  currentBookings: number;
}

const TIMES = ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30"];

export default function ManageSlots() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [form, setForm] = useState({ date: "", time: "", label: "", maxBookings: "3" });

  // FIXED: Real-time listener (onSnapshot) lagaya takay user ke booking karte hi yahan count live update ho
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "Slots"), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Slot));
      data.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
      setSlots(data);
      setLoading(false);
    }, (error) => {
      console.error("Real-time listener error:", error);
      setLoading(false);
    });

    return () => unsubscribe(); // Component unmount hone par data listening band ho jayegi
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "Slots"), {
        date: form.date, 
        time: form.time,
        label: form.label || `${form.date} at ${form.time}`,
        available: true, 
        maxBookings: Number(form.maxBookings), 
        currentBookings: 0,
        createdAt: serverTimestamp(),
      });
      setForm({ date: "", time: "", label: "", maxBookings: "3" });
      setShowForm(false);
    } catch (e) { console.error(e); } finally { setSaving(false); }
  };

  const toggleAvailable = async (slot: Slot) => {
    await updateDoc(doc(db, "Slots", slot.id), { available: !slot.available });
  };

  const deleteSlot = async (id: string) => {
    if (!confirm("Delete this slot?")) return;
    await deleteDoc(doc(db, "Slots", id));
  };

  // FIXED: Loop calls ko khatam karke Firebase WriteBatch use kiya (Saray slots ek single request mein save honge)
  const addDaySlots = async () => {
    if (!form.date) { alert("Date select karein!"); return; }
    setSaving(true);
    try {
      const batch = writeBatch(db);
      
      // Pehle check karein ke is date par pehle se to slots majood nahi
      const existingDates = slots.some(s => s.date === form.date);
      if (existingDates && !confirm("Is date par pehle se slots hain. Kya aap mazeed duplicate slots add karna chahte hain?")) {
        setSaving(false);
        return;
      }

      TIMES.forEach((t) => {
        const newSlotRef = doc(collection(db, "Slots")); // Auto ID generate karein
        batch.set(newSlotRef, {
          date: form.date, 
          time: t,
          label: `${form.date} at ${t}`,
          available: true, 
          maxBookings: 3, 
          currentBookings: 0,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit(); // Ek click par saara data network par chala jayega
      setShowForm(false);
      alert(`✅ All ${TIMES.length} slots successfully activated for ${form.date}!`);
    } catch (err) { 
      console.error("Batch add error:", err);
    } finally { setSaving(false); }
  };

  const todaySlots = slots.filter(s => s.date === selectedDate);
  const uniqueDates = [...new Set(slots.map(s => s.date))].sort();

  return (
    <div style={{ padding: "10px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "bold", color: "#1f2937", margin: 0 }}>📅 Manage Slots</h1>
          <p style={{ margin: "3px 0 0", color: "#6b7280", fontSize: "12px" }}>Available time slots manage karein (Real-time Sync Active)</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          style={{ backgroundColor: "#f97316", color: "#fff", padding: "10px 20px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600", fontSize: "14px" }}>
          + Add Slots
        </button>
      </div>

      {/* Add Slot Form */}
      {showForm && (
        <div style={{ backgroundColor: "#fff", borderRadius: "14px", padding: "20px", marginBottom: "20px", boxShadow: "0 2px 8px rgba(0,0,0,.08)", border: "1px solid #f0f0f0" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: "16px" }}>New Slot Add Karein</h3>
          <form onSubmit={handleAdd}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px", marginBottom: "14px" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#555", marginBottom: "5px" }}>Date *</label>
                <input type="date" value={form.date} min={new Date().toISOString().split("T")[0]}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", outline: "none", boxSizing: "border-box" }} required />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#555", marginBottom: "5px" }}>Time *</label>
                <select value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", outline: "none", boxSizing: "border-box" }} required>
                  <option value="">Select Time</option>
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "#555", marginBottom: "5px" }}>Max Bookings</label>
                <input type="number" value={form.maxBookings} min="1" max="10"
                  onChange={e => setForm({ ...form, maxBookings: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", outline: "none", boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button type="submit" disabled={saving}
                style={{ padding: "10px 20px", backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
                {saving ? "Adding..." : "Add Single Slot"}
              </button>
              <button type="button" onClick={addDaySlots} disabled={saving}
                style={{ padding: "10px 20px", backgroundColor: "#3b82f6", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
                {saving ? "Adding..." : `Add All Day Slots (${TIMES.length} slots)`}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ padding: "10px 20px", border: "1px solid #e5e7eb", borderRadius: "8px", cursor: "pointer", background: "#fff" }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Date Selector */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "18px", overflowX: "auto", paddingBottom: "5px" }}>
        {uniqueDates.map(d => (
          <button key={d} onClick={() => setSelectedDate(d)}
            style={{ padding: "8px 16px", border: "none", borderRadius: "20px", cursor: "pointer", fontWeight: "600", fontSize: "12px", whiteSpace: "nowrap", backgroundColor: selectedDate === d ? "#f97316" : "#f3f4f6", color: selectedDate === d ? "#fff" : "#555" }}>
            {d === new Date().toISOString().split("T")[0] ? "Today" : d}
            <span style={{ marginLeft: "5px", backgroundColor: selectedDate === d ? "rgba(255,255,255,0.3)" : "#e5e7eb", padding: "1px 6px", borderRadius: "10px", fontSize: "11px" }}>
              {slots.filter(s => s.date === d).length}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}>Loading...</div>
      ) : todaySlots.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", backgroundColor: "#fff", borderRadius: "12px" }}>
          <p style={{ color: "#9ca3af" }}>Is date ke liye koi slot nahi. "Add Slots" se add karein.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "10px" }}>
          {todaySlots.map(slot => {
            // FIXED: Agar currentBookings limit tak pohnch jayein to custom styling triggers apply hongey
            const isFull = slot.currentBookings >= slot.maxBookings;
            const displayAvailable = slot.available && !isFull;

            return (
              <div key={slot.id} style={{
                backgroundColor: "#fff", borderRadius: "12px", padding: "14px",
                boxShadow: "0 2px 6px rgba(0,0,0,.06)", textAlign: "center",
                border: `2px solid ${isFull ? "#fca5a5" : displayAvailable ? "#d1fae5" : "#fee2e2"}`,
                opacity: displayAvailable ? 1 : 0.6
              }}>
                <p style={{ margin: "0 0 4px", fontSize: "18px", fontWeight: "bold", color: "#1f2937" }}>{slot.time}</p>
                <p style={{ margin: "0 0 8px", fontSize: "11px", color: isFull ? "#dc2626" : "#888", fontWeight: isFull ? "bold" : "normal" }}>
                  {slot.currentBookings}/{slot.maxBookings} {isFull ? "⚠️ FULL" : "bookings"}
                </p>
                <div style={{ display: "flex", gap: "5px", justifyContent: "center" }}>
                  <button onClick={() => toggleAvailable(slot)}
                    disabled={isFull} // Full slot ko admin block status se override karega
                    style={{ padding: "4px 10px", fontSize: "11px", border: "none", borderRadius: "6px", cursor: isFull ? "not-allowed" : "pointer", fontWeight: "600", backgroundColor: isFull ? "#fee2e2" : displayAvailable ? "#dcfce7" : "#f3f4f6", color: isFull ? "#dc2626" : displayAvailable ? "#059669" : "#9ca3af" }}>
                    {isFull ? "Full Booked" : displayAvailable ? "Open" : "Closed"}
                  </button>
                  <button onClick={() => deleteSlot(slot.id)}
                    style={{ padding: "4px 8px", fontSize: "11px", border: "none", borderRadius: "6px", cursor: "pointer", backgroundColor: "#fee2e2", color: "#dc2626" }}>
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}