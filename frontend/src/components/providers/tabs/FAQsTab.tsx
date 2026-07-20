import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { providerStyles } from "../../../styles/providerStyles";

const FAQS = [
  {
    question: "How do I book this provider?",
    answer:
      "Click the \"Book Service\" button, pick a date and time, and confirm your address. The provider will be notified right away.",
  },
  {
    question: "Is this provider verified?",
    answer:
      "Providers go through a verification process before they can list services on LocalLink, so you can book with confidence.",
  },
  {
    question: "How do I contact the provider?",
    answer:
      "Use the \"Message\" button or the phone and email listed at the top of this page to reach out directly.",
  },
  {
    question: "What if I need to cancel or reschedule?",
    answer:
      "You can manage your upcoming bookings from your profile's booking history, where cancellation options are available.",
  },
];

export default function FAQsTab() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-5">Frequently Asked Questions</h2>
      <div className="space-y-3">
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={index} className={providerStyles.faqItem}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className={providerStyles.faqQuestionButton}
              >
                {faq.question}
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-gray-500 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-gray-600 text-sm leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
