import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase";

const sampleServices = [
  {
    name: "Bridal Makeup",
    description: "Complete bridal makeup with hair styling and dressing assistance. Perfect for your special day.",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800",
    price: 15000,
    duration: "180 min",
    category: "Makeup"
  },
  {
    name: "Hair Cut & Styling",
    description: "Professional haircut with washing and styling. Includes consultation for the best look.",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800",
    price: 1200,
    duration: "45 min",
    category: "Hair"
  },
  {
    name: "Facial Treatment",
    description: "Deep cleansing facial with massage, mask, and moisturizing. Glowing skin guaranteed.",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800",
    price: 2500,
    duration: "60 min",
    category: "Facial"
  },
  {
    name: "Manicure & Pedicure",
    description: "Complete hand and foot care with nail shaping, cuticle care, and polish application.",
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800",
    price: 1800,
    duration: "90 min",
    category: "Nails"
  },
  {
    name: "Hair Coloring",
    description: "Full hair coloring with premium quality dyes. Multiple colors available.",
    image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800",
    price: 4500,
    duration: "120 min",
    category: "Hair"
  },
  {
    name: "Threading",
    description: "Professional eyebrow and facial threading for clean, defined features.",
    image: "https://images.unsplash.com/photo-1588117305388-c26012077d5d?w=800",
    price: 300,
    duration: "20 min",
    category: "Threading"
  },
  {
    name: "Waxing Full Body",
    description: "Complete body waxing with premium wax. Smooth skin for weeks.",
    image: "https://images.unsplash.com/photo-1552693673-1bf958298935?w=800",
    price: 3500,
    duration: "90 min",
    category: "Waxing"
  },
  {
    name: "Head Massage",
    description: "Relaxing head massage with aromatic oils. Stress relief guaranteed.",
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800",
    price: 1000,
    duration: "30 min",
    category: "Massage"
  },
  {
    name: "Keratin Treatment",
    description: "Professional keratin hair treatment for smooth, frizz-free hair.",
    image: "https://paddiehairandmore.com/wp-content/uploads/2025/05/hwcw6swzmtlyeuzchxdu-2048x1080.webp",
    price: 8000,
    duration: "180 min",
    category: "Hair"
  }
];

const sampleProducts = [
  { name: "Hair Serum", description: "Premium hair serum for silky smooth hair.", price: "Rs. 1,200", image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=400" },
  { name: "Face Cream", description: "Anti-aging face cream with natural ingredients.", price: "Rs. 950", image: "https://images.unsplash.com/photo-1570194065650-d99fb4ee8e39?w=400" },
  { name: "Nail Polish Set", description: "Set of 6 vibrant nail polish colors.", price: "Rs. 800", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400" },
  { name: "Body Lotion", description: "Moisturizing body lotion with vitamin E.", price: "Rs. 1,100", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400" },
  { name: "Perfume", description: "Long-lasting floral perfume.", price: "Rs. 2,500", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=400" },
  { name: "Hair Oil", description: "Natural hair oil for hair growth.", price: "Rs. 650", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400" }
];

export default function SeedData() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const seedServices = async () => {
    setLoading(true);
    setMessage("Adding sample services...");
    try {
      for (const service of sampleServices) {
        await addDoc(collection(db, "Service"), {
          ...service,
          createdAt: serverTimestamp()
        });
      }
      setMessage(`✅ Added ${sampleServices.length} services successfully!`);
    } catch (error) {
      setMessage("❌ Error: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const seedProducts = async () => {
    setLoading(true);
    setMessage("Adding sample products...");
    try {
      for (const product of sampleProducts) {
        await addDoc(collection(db, "products"), {
          ...product,
          createdAt: serverTimestamp()
        });
      }
      setMessage(`✅ Added ${sampleProducts.length} products successfully!`);
    } catch (error) {
      setMessage("❌ Error: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 my-4">
      <h3 className="font-semibold text-yellow-800 mb-2">📦 Sample Data Seeder</h3>
      <p className="text-sm text-yellow-700 mb-3">Add sample data to your Firebase database</p>
      <div className="flex gap-2">
        <button
          onClick={seedServices}
          disabled={loading}
          className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-600 disabled:opacity-50"
        >
          Add Sample Services
        </button>
        <button
          onClick={seedProducts}
          disabled={loading}
          className="bg-pink-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-pink-600 disabled:opacity-50"
        >
          Add Sample Products
        </button>
      </div>
      {message && <p className="text-sm mt-3 text-green-600 font-medium">{message}</p>}
    </div>
  );
}
