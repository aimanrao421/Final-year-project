import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/firebase";

interface Story {
  id: string;
  title: string;
  excerpt: string;
  image: string;
}

export default function AdminStories() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Story | null>(null);
  const [form, setForm] = useState({ title: "", excerpt: "" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchStories = async () => {
    try {
      const snap = await getDocs(collection(db, "stories"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Story));
      setStories(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStories(); }, []);

  const resetForm = () => {
    setForm({ title: "", excerpt: "" });
    setImageFile(null);
    setEditing(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = editing?.image || "";
      if (imageFile) {
        const storageRef = ref(storage, `stories/${imageFile.name}_${Date.now()}`);
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
      }
      const data = { title: form.title, excerpt: form.excerpt, image: imageUrl };
      if (editing) {
        await updateDoc(doc(db, "stories", editing.id), data);
      } else {
        await addDoc(collection(db, "stories"), { ...data, createdAt: serverTimestamp() });
      }
      resetForm();
      fetchStories();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this story?")) return;
    await deleteDoc(doc(db, "stories", id));
    fetchStories();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Stories</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="bg-teal-500 text-white px-5 py-2 rounded-lg font-medium hover:bg-teal-600">+ Add Story</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{editing ? "Edit Story" : "Add Story"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Story Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" required />
              <textarea placeholder="Excerpt" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} rows={3} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" required />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="w-full" />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="flex-1 bg-teal-500 text-white py-2.5 rounded-lg font-semibold hover:bg-teal-600 disabled:opacity-50">{saving ? "Saving..." : editing ? "Update" : "Add"}</button>
                <button type="button" onClick={resetForm} className="px-6 py-2.5 border rounded-lg hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : stories.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl"><p className="text-gray-400 text-lg">No stories yet.</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stories.map((s) => (
            <div key={s.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <img src={s.image || "https://via.placeholder.com/400x200"} alt={s.title} className="w-full h-44 object-cover" />
              <div className="p-4">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{s.excerpt}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => { setEditing(s); setForm({ title: s.title, excerpt: s.excerpt }); setShowForm(true); }} className="bg-blue-100 text-blue-600 px-3 py-1 rounded text-sm hover:bg-blue-200">Edit</button>
                  <button onClick={() => handleDelete(s.id)} className="bg-red-100 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-200">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
