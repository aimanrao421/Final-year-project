import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
// Firebase ki auth import ki hai ab
import { db, auth } from "../firebase/firebase"; 

export default function Ratings() {
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const submitRating = async (event: React.FormEvent) => {
    event.preventDefault(); 
    
    // AuthContext ki jagah direct Firebase Auth se user check kar rahe hain
    const currentUser = auth.currentUser;
    
    if (!currentUser) {
      alert("Aapka session expire ho gaya hai, please page refresh karein.");
      return;
    }
    
    setSaving(true);
    try {
      const payload = {
        userId: currentUser.uid,
        userName: currentUser.displayName || "Customer",
        userEmail: currentUser.email || "No Email",
        rating: rating,
        message: message,
        target: "salon", 
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "Ratings"), payload);

      setSaved(true);
      setMessage("");
      setRating(5);
      
      setTimeout(() => {
        setSaved(false);
      }, 3000);

    } catch (error) {
      console.error("Firebase Error:", error);
      alert("Rating save nahi ho saki. Please apni internet connection check karein.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-orange-500">Rate Your Experience</h1>
        <p className="mt-2 text-gray-500">Hamari service ko rating dein.</p>
      </div>

      <form onSubmit={submitRating} className="rounded-2xl bg-white p-6 shadow-sm space-y-5">
        {saved && (
          <div className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
            Thank you! Aapki rating save ho gayi hai.
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Stars</label>
          <select 
            value={rating} 
            onChange={(e) => setRating(Number(e.target.value))} 
            className="w-full rounded-lg border px-4 py-2.5 outline-none focus:border-orange-500"
          >
            {[5, 4, 3, 2, 1].map((star) => (
              <option key={star} value={star}>{star} Star</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Feedback</label>
          <textarea 
            value={message} 
            onChange={(e) => setMessage(e.target.value)} 
            rows={4} 
            className="w-full rounded-lg border px-4 py-3 outline-none focus:border-orange-500" 
            placeholder="Apna experience yahan likhein..." 
            required 
          />
        </div>

        <button 
          type="submit"
          disabled={saving} 
          className="w-full rounded-lg bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Submit Rating"}
        </button>
      </form>
    </div>
  );
}