import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface OrderItem {
  id: string;
  name: string;
  price: string | number;
  qty: number;
}

interface Order {
  id: string;
  orderNumber?: number;
  userName: string;
  userEmail?: string;
  phone: string;
  city: string;
  address: string;
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  cardLast4?: string;
  status?: string;
  createdAt: any;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const snap = await getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc")));
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateOrderStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, "orders", id), { status });
    fetchOrders();
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("Delete this order?")) return;
    await deleteDoc(doc(db, "orders", id));
    fetchOrders();
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-800">Product Orders</h1>

      {loading ? (
        <div className="py-12 text-center text-gray-400">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl bg-white py-12 text-center text-gray-400">No product orders yet.</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row">
                <div>
                  <h3 className="font-semibold text-gray-900">{order.userName || "Customer"}</h3>
                  <p className="text-sm text-gray-500">Order #{order.orderNumber || order.id.slice(-6).toUpperCase()}</p>
                  <p className="text-sm text-gray-500">{order.phone} | {order.city}</p>
                  <p className="text-sm text-gray-500">{order.address}</p>
                  <p className="mt-2 text-xs text-orange-600">
                    Payment: {order.paymentMethod || "card"} | {order.paymentStatus || "pending"}
                    {order.cardLast4 ? ` | Card ****${order.cardLast4}` : ""}
                  </p>
                </div>
                <div className="text-left md:text-right">
                  <p className="text-xl font-bold text-orange-500">Rs. {Number(order.total || 0).toLocaleString()}</p>
                  <select
                    value={order.status || "pending"}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className="mt-2 rounded border border-gray-300 px-3 py-1 text-sm outline-none focus:border-orange-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-gray-50 p-3">
                <p className="mb-2 text-sm font-semibold text-gray-700">Products</p>
                <div className="space-y-1">
                  {(order.items || []).map((item) => (
                    <div key={`${order.id}-${item.id}`} className="flex justify-between text-sm text-gray-600">
                      <span>{item.name} x {item.qty}</span>
                      <span>{typeof item.price === "number" ? `Rs. ${item.price}` : item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={() => deleteOrder(order.id)} className="mt-4 text-sm font-medium text-red-500 hover:underline">Delete Order</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}