import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

interface ChatMessage {
  sender: "bot" | "user";
  text: string;
}

const quickQuestions = [
  "How to book?",
  "Home service cities?",
  "Payment method?",
  "Track booking?",
  "Rate worker?",
];

const getBotReply = (input: string) => {
  const text = input.toLowerCase();

  if (text.includes("book") || text.includes("appointment")) {
    return "Service book karne ke liye Services page par jao, service select karo, subservice choose karo, date/time set karo, phone OTP verify karo, phir Rs. 1000 advance card payment ke saath booking request submit karo.";
  }

  if (text.includes("home") || text.includes("city") || text.includes("ghar")) {
    return "Home service Lodhran, Bahawalpur, Kharor Pakka, Dunia Pur aur Shujabad mein available hai. Home service ke liye Rs. 500 extra charges lagenge. Baaki cities ke liye At Salon option choose karein.";
  }

  if (text.includes("payment") || text.includes("card") || text.includes("advance") || text.includes("pay")) {
    return "Payment card ke through hoti hai. Booking ke liye Rs. 1000 advance required hai. Card number/CVV database mein save nahi hota, sirf last 4 digits save hote hain.";
  }

  if (text.includes("track") || text.includes("notification") || text.includes("status")) {
    return "Booking updates Notifications page par milengi. Admin jab booking confirm/cancel/complete karega ya staff assign karega to customer ko notification mil jayegi.";
  }

  if (text.includes("worker")) {
    return "Worker panel remove kar diya gaya hai. Admin panel ke Workers section mein staff add hota hai, aur admin booking par staff assign karta hai.";
  }

  if (text.includes("rating") || text.includes("rate")) {
    return "Customer Ratings page par salon aur completed service ke worker ko rating de sakta hai. Admin /admin/ratings par ratings dekh sakta hai.";
  }

  if (text.includes("contact") || text.includes("help") || text.includes("support")) {
    return "Support ke liye Contact page se message bhej sakte hain. Admin panel ke Messages section mein customer messages show hote hain.";
  }

  if (text.includes("service") || text.includes("makeup") || text.includes("nail") || text.includes("facial")) {
    return "Parisa Salon mein Makeup, Nail, Waxing, Facial, Massage aur Hair Styling services available hain. Prices aur subservices Firebase backend se load hoti hain.";
  }

  return "Main Parisa AI Assistant hoon. Aap booking, services, payment, home service cities, worker assignment, ratings ya contact support ke baare mein pooch sakte hain.";
};

export default function AIChatBox() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "bot",
      text: "Assalam o Alaikum! Main Parisa AI Assistant hoon. Aapko booking, services ya payment ke baare mein help chahiye?",
    },
  ]);

  const unreadLabel = useMemo(() => (open ? "" : "Ask AI"), [open]);

  const sendMessage = (messageText = input) => {
    const trimmed = messageText.trim();
    if (!trimmed) return;

    setMessages((current) => [
      ...current,
      { sender: "user", text: trimmed },
      { sender: "bot", text: getBotReply(trimmed) },
    ]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-[80]">
      {open && (
        <div className="mb-4 w-[330px] overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-2xl sm:w-[380px]">
          <div className="bg-gradient-to-r from-orange-500 to-pink-500 px-5 py-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold">Parisa AI Assistant</h3>
                <p className="text-xs text-white/80">Online beauty support</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-full bg-white/20 px-3 py-1 text-sm hover:bg-white/30">
                Close
              </button>
            </div>
          </div>

          <div className="max-h-[330px] space-y-3 overflow-y-auto bg-orange-50/40 p-4">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[82%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${message.sender === "user" ? "bg-orange-500 text-white" : "bg-white text-gray-700 shadow-sm"}`}>
                  {message.text}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-orange-100 bg-white p-4">
            <div className="mb-3 flex flex-wrap gap-2">
              {quickQuestions.map((question) => (
                <button
                  key={question}
                  onClick={() => sendMessage(question)}
                  className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600 hover:bg-orange-100"
                >
                  {question}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") sendMessage();
                }}
                placeholder="Type your question..."
                className="w-full rounded-full border border-gray-200 px-4 py-2 text-sm outline-none focus:border-orange-500"
              />
              <button onClick={() => sendMessage()} className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600">
                Send
              </button>
            </div>
            <div className="mt-3 flex justify-between text-xs text-gray-400">
              <Link to="/services" className="hover:text-orange-500">Services</Link>
              <Link to="/contact" className="hover:text-orange-500">Contact</Link>
              <Link to="/faq" className="hover:text-orange-500">FAQ</Link>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((current) => !current)}
        className="group flex items-center gap-3 rounded-full bg-orange-500 px-5 py-4 font-bold text-white shadow-xl shadow-orange-200 hover:bg-orange-600"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-orange-500">AI</span>
        {unreadLabel && <span>{unreadLabel}</span>}
      </button>
    </div>
  );
}
