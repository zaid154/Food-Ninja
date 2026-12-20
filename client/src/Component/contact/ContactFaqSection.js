import { AnimatePresence, CollapseSection, RevealSection } from "../MotionPrimitives";

const ContactFaqSection = ({ faqs, openFaq, onToggleFaq }) => (
  <RevealSection y={22} duration={0.5} className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm shadow-slate-900/[0.02]">
    <div className="mb-6">
      <span className="text-xs font-black uppercase tracking-widest text-emerald-700">Frequently Asked Questions</span>
      <h2 className="mt-1 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Customer Support Knowledge Base</h2>
      <p className="text-xs text-slate-500 mt-0.5">Quick answers to common order, cancellation, and refund questions.</p>
    </div>

    <div className="space-y-3">
      {faqs.map((faq, index) => {
        const isOpen = openFaq === index;
        return (
          <div
            key={faq.q}
            className={`rounded-xl border overflow-hidden transition-all duration-250 ${
              isOpen ? "border-emerald-400 bg-emerald-50/20 shadow-xs shadow-emerald-950/5" : "border-slate-200/80 bg-white hover:border-slate-300"
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => onToggleFaq(isOpen ? null : index)}
              className="flex w-full items-center justify-between p-4 text-left text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
            >
              <span className={isOpen ? "text-emerald-950" : ""}>{faq.q}</span>
              <span
                aria-hidden="true"
                className={`ml-3 relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                  isOpen ? "bg-emerald-600 text-white shadow-2xs" : "bg-slate-100 text-slate-600"
                }`}
              >
                <span className="h-[1.8px] w-2.5 rounded-full bg-current" />
                <span
                  className={`absolute h-2.5 w-[1.8px] rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none ${
                    isOpen ? "rotate-90 scale-0" : "rotate-0 scale-100"
                  }`}
                />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <CollapseSection duration={0.24} className="border-t border-emerald-100 bg-slate-50/50">
                  <div className="px-4 pb-4 pt-3 text-xs text-slate-600 leading-relaxed">{faq.a}</div>
                </CollapseSection>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  </RevealSection>
);

export default ContactFaqSection;
