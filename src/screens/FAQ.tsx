import { useState } from "react";

const faqs = [
  { q: "How do I book an appointment?", a: "Simply browse our services, select the one you need, and click 'Book Now'. Choose your preferred date and time, and we'll confirm your booking." },
  { q: "Can I cancel or reschedule?", a: "Yes, you can cancel or reschedule up to 2 hours before your appointment at no charge." },
  { q: "Do you provide home service?", a: "Yes. Home service is available in Bahawalpur, Kharor Pakka, Dunia Pur and Shuja Bad with Rs. 500 extra home service charges." },
  { q: "Can I visit the salon instead of home service?", a: "Yes. At Salon service is available for all customers. If your city is not in the home-service list, please select At Salon while booking." },
  { q: "What payment methods do you accept?", a: "We accept EasyPaisa, JazzCash, bank transfer, and cash after service. Cash after service still requires Rs. 500 advance payment." },
  { q: "Is Rs. 500 advance compulsory?", a: "Yes. For cash after service, Rs. 500 advance is required. Admin verifies the reference before confirming the booking." },
  { q: "What happens if I enter a fake payment reference?", a: "Admin will not confirm the booking until payment is verified. Your booking will stay payment-pending." },
  { q: "How are your prices determined?", a: "Prices are based on the selected service/subservice. Home service has Rs. 500 additional charges." },
  { q: "How will I know my booking is confirmed?", a: "When admin confirms your booking, you will receive a notification with date, time, service and worker details." },
  { q: "Will the worker receive my number and address?", a: "Yes, after admin assigns a worker, the worker will see your phone number and address so they can call and confirm the exact location." },
  { q: "Can I rate the salon?", a: "Yes. After login, go to Ratings page and submit a salon rating." },
  { q: "Can I rate the worker?", a: "Yes. After a completed worker service, you can rate the assigned worker from the Ratings page." },
  { q: "Where can I see notifications?", a: "Customer notifications are available from the Notifications link in the navbar." },
  { q: "Can admin add new services and offers?", a: "Yes. Admin can add or update services, products, offers and stories from the admin panel." },
  { q: "Will I get notified when a new offer is added?", a: "Yes. Customers receive notifications when admin adds or updates offers." },
  { q: "Is my data safe?", a: "Absolutely. We use industry-standard encryption and never share your personal information." },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-orange-500 mb-3">Frequently Asked Questions</h1>
        <p className="text-gray-500">Find answers to common questions below.</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <button
              className="w-full flex justify-between items-center p-5 text-left font-medium text-gray-800 hover:bg-gray-50"
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
            >
              <span>{faq.q}</span>
              <svg className={`w-5 h-5 transition-transform ${openIndex === i ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {openIndex === i && (
              <div className="px-5 pb-5 text-gray-500 leading-relaxed">{faq.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
