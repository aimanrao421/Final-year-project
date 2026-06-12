import { addDoc, collection, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { db } from "../firebase/firebase";

interface NotificationPayload {
  userId: string;
  title: string;
  message: string;
  type?: string;
  link?: string;
  bookingId?: string;
}

export const createNotification = async ({ userId, title, message, type = "general", link = "", bookingId = "" }: NotificationPayload) => {
  if (!userId) return;
  await addDoc(collection(db, "Notification"), {
    userId,
    title,
    message,
    type,
    link,
    bookingId,
    read: false,
    createdAt: serverTimestamp(),
  });
};

export const notifyCustomers = async (title: string, message: string, link = "") => {
  const snap = await getDocs(query(collection(db, "users"), where("role", "==", "customer")));
  await Promise.all(
    snap.docs.map((userDoc) => createNotification({ userId: userDoc.id, title, message, type: "customer-update", link }))
  );
};