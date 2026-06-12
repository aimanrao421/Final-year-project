import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { notifyCustomers } from "../utils/notifications";

interface Offer {
  id: string;
  title: string;
  description: string;
  code: string;
  discount: string;
  type?: "offer" | "deal";
  active: boolean;
}

export default function AdminOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [form, setForm] = useState({ title: "", description: "", code: "", discount: "", type: "offer" as "offer" | "deal", active: true });

  const fetchOffers = async () => {
    try {
      const snap = await getDocs(collection(db, "Offers"));
      setOffers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Offer)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOffers(); }, []);

  const resetForm = () => {
    setForm({ title: "", description: "", code: "", discount: "", type: "offer", active: true });
    setEditing(null);
    setShowForm(false);
  };

  const saveOffer = async (event: React.FormEvent) => {
    event.preventDefault();
    const data = { ...form };
    if (editing) {
      await updateDoc(doc(db, "Offers", editing.id), data);
      await notifyCustomers("Offer Updated", `${form.title} offer update ho gaya hai.`, "/offers");
    } else {
      await addDoc(collection(db, "Offers"), { ...data, createdAt: serverTimestamp() });
      await notifyCustomers("New Offer Added", `${form.title} offer ab available hai.`, "/offers");
    }
    resetForm();
    fetchOffers();
  };

  const removeOffer = async (id: string) => {
    if (!confirm("Delete this offer?")) return;
    const deletedOffer = offers.find((offer) => offer.id === id);
    await deleteDoc(doc(db, "Offers", id));
    if (deletedOffer) await notifyCustomers("Offer Removed", `${deletedOffer.title} offer ab available nahi hai.`, "/offers");
    fetchOffers();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Offers & Deals</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="bg-orange-500 text-white px-5 py-2 rounded-lg font-medium hover:bg-orange-600">+ Add Offer/Deal</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{editing ? "Edit Offer/Deal" : "Add Offer/Deal"}</h2>
            <form onSubmit={saveOffer} className="space-y-4">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "offer" | "deal" })} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none">
                <option value="offer">Offer</option>
                <option value="deal">Deal</option>
              </select>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Offer title" className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" required />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Offer details" rows={3} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" required />
              <div className="grid grid-cols-2 gap-4">
                <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="Code e.g. PARISA20" className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
                <input value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} placeholder="Discount e.g. 20%" className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active offer
              </label>
              <div className="flex gap-3">
                <button className="flex-1 bg-orange-500 text-white py-2.5 rounded-lg font-semibold hover:bg-orange-600">Save Offer</button>
                <button type="button" onClick={resetForm} className="px-6 py-2.5 border rounded-lg hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : offers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl"><p className="text-gray-400 text-lg">No offers yet.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <div key={offer.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
              <div className="flex justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{offer.title}</h3>
                  <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${offer.type === "deal" ? "bg-pink-100 text-pink-700" : "bg-orange-100 text-orange-700"}`}>
                    {offer.type === "deal" ? "Deal" : "Offer"}
                  </span>
                  <p className="text-gray-500 text-sm mt-1">{offer.description}</p>
                  <p className="mt-3 text-orange-500 font-bold">{offer.discount || "Special discount"}</p>
                  {offer.code && <p className="text-xs text-gray-500">Code: {offer.code}</p>}
                </div>
                <span className={`h-fit px-3 py-1 rounded-full text-xs font-medium ${offer.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{offer.active ? "Active" : "Inactive"}</span>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => { setEditing(offer); setForm({ title: offer.title, description: offer.description, code: offer.code || "", discount: offer.discount || "", type: offer.type || "offer", active: offer.active !== false }); setShowForm(true); }} className="bg-blue-100 text-blue-600 px-3 py-1 rounded text-sm hover:bg-blue-200">Edit</button>
                <button onClick={() => removeOffer(offer.id)} className="bg-red-100 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-200">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}