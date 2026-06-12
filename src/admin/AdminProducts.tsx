import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase"; 

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  image: string;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", image: "" });
  const [saving, setSaving] = useState(false);

  // 1. Firestore se products load karne ka function (Capital 'Products')
  const fetchProducts = async () => {
    try {
      // 🔥 FIX: Collection name Capital "Products" kar diya hai
      const snap = await getDocs(collection(db, "Products"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product));
      setProducts(data);
    } catch (e: any) {
      console.error("Fetch Error:", e);
      alert("❌ Products load nahi ho sakeen: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const resetForm = () => {
    setForm({ name: "", description: "", price: "", image: "" });
    setEditing(null);
    setShowForm(false);
  };

  // 2. Product ADD aur EDIT karne ka main function (Capital 'Products')
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const finalImageUrl = form.image.trim() || "https://via.placeholder.com/200";

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: form.price.trim(),
        image: finalImageUrl,
      };

      if (editing) {
        // 🔥 FIX: Collection name Capital "Products" mein update hoga
        await updateDoc(doc(db, "Products", editing.id), productData);
        alert("✅ Product kamyabi se update ho gayi!");
      } else {
        // 🔥 FIX: Nayi product direct Capital "Products" mein add hogi
        await addDoc(collection(db, "Products"), {
          ...productData,
          createdAt: serverTimestamp(),
        });
        alert("🎉 Nayi Product kamyabi se ADD ho gayi hai!");
      }

      resetForm();
      fetchProducts();
    } catch (error: any) {
      console.error("Submit Error:", error);
      alert("❌ Saving failed: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  // 3. Product Delete karne ka function (Capital 'Products')
  const handleDelete = async (id: string) => {
    if (!confirm("Kya aap waqai is product ko delete karna chahti hain?")) return;
    try {
      // 🔥 FIX: Collection name Capital "Products"
      await deleteDoc(doc(db, "Products", id));
      alert("🗑️ Product delete ho gayi!");
      fetchProducts();
    } catch (e: any) {
      alert("❌ Delete failure: " + e.message);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Products (Main Database)</h1>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-pink-500 text-white px-5 py-2 rounded-lg font-medium hover:bg-pink-600 transition"
        >
          + Add Product
        </button>
      </div>

      {/* Pop-up Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {editing ? "📝 Edit Product Details" : "🛍️ Add New Product"}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  placeholder="e.g., Concealer"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  placeholder="Product details..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Price *</label>
                <input
                  type="text"
                  placeholder="e.g., 1200"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Product Image URL *</label>
                <input
                  type="text"
                  placeholder="Google se image address copy karke yahan paste karein"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-pink-500 text-white py-2.5 rounded-lg font-semibold hover:bg-pink-600 disabled:opacity-50 transition"
                >
                  {saving ? "Saving Data..." : editing ? "Update Product" : "Add Product"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2.5 border rounded-lg text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <div className="text-center py-12 text-gray-500 font-medium">🔄 Loading Products...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-dashed">
          <p className="text-gray-400 text-lg">Abhi tak koi product add nahi ki gayi.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm border p-4 flex flex-col justify-between hover:shadow-md transition">
              <div>
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-48 object-cover rounded-lg mb-4 bg-gray-100"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/200";
                  }}
                />
                <h3 className="font-bold text-lg text-gray-800">{p.name}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{p.description || "No description."}</p>
              </div>
              
              <div>
                <p className="text-pink-500 font-bold text-xl mt-3">Rs. {p.price}</p>
                <div className="flex gap-2 mt-4 border-t pt-3">
                  <button
                    onClick={() => {
                      setEditing(p);
                      setForm({ name: p.name, description: p.description, price: p.price, image: p.image });
                      setShowForm(true);
                    }}
                    className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="flex-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}