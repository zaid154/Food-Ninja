import LegalDocumentLayout from "./LegalDocumentLayout";

const TERMS_SECTIONS = [
  {
    num: "01",
    title: "FoodNinja Restaurant Operations & Culinary Services",
    items: [
      { prefix: "1.1 Direct Kitchen Operations:", text: "FoodNinja operates its own certified professional kitchen and food preparation facility. All recipes, dishes, and beverages presented on this platform are freshly cooked on order by our executive culinary staff. We are a direct restaurant brand, not a third-party aggregator." },
      { prefix: "1.2 Freshness & Hygiene Standard:", text: "Every dish is prepared adhering strictly to FSSAI standards and international kitchen hygiene practices. Meals are packaged in food-grade, tamper-evident containers to guarantee freshness and heat retention during transit." },
      { prefix: "1.3 Delivery Logistics:", text: "Delivery is executed via our dedicated dispatch team and trusted logistics partners to ensure prompt delivery within estimated transit windows." }
    ]
  },
  {
    num: "02",
    title: "Dietary Markers (Veg, Non-Veg, Vegan) & Allergen Verification",
    items: [
      { prefix: "2.1 Strict Kitchen Segregation:", text: "We proudly prepare authentic Vegetarian, Non-Vegetarian, and Vegan dishes. Our kitchen maintains strictly segregated preparation zones, cookware, and cutting boards to avoid cross-contact between Vegetarian and Non-Vegetarian items." },
      { prefix: "2.2 Certified Dietary Badges:", text: "Every menu item is clearly labeled with its respective dietary symbol: Green badge (Vegetarian), Red badge (Non-Vegetarian), and Vegan markers. Detailed ingredient listings and calorie counts are provided on each recipe card." },
      { prefix: "2.3 Allergen Protocols:", text: "While our kitchen follows thorough sanitization, common ingredients containing gluten, tree nuts, peanuts, dairy, soy, or eggs are present in our facility. Customers with acute, life-threatening medical allergies must review ingredient breakdowns carefully and note special requirements during checkout." },
      { prefix: "2.4 Fresh-to-Order Guarantee:", text: "We never serve frozen, pre-cooked, or leftover dishes. Every order triggers fresh preparation immediately upon confirmation." }
    ]
  },
  {
    num: "03",
    title: "Orders, Pricing, Billing & Payment Processing",
    items: [
      { prefix: "3.1 Order Confirmation:", text: "An order placed on FoodNinja constitutes an offer to purchase freshly prepared food. Acceptance occurs when our kitchen begins active preparation." },
      { prefix: "3.2 Transparent Pricing & Taxes:", text: "Menu prices are the item prices. Applicable GST, delivery charges, and packaging or handling fees are shown separately in the checkout bill before you place your order." },
      { prefix: "3.3 Secure Payment Gateways:", text: "Payments are processed via PCI-DSS certified third-party payment gateways (Razorpay, Stripe, UPI, Net Banking). FoodNinja does not store your credit/debit card numbers, CVVs, or banking PINs." }
    ]
  },
  {
    num: "04",
    title: "Delivery Windows, Hot Dispatch & Force Majeure",
    items: [
      { prefix: "4.1 Estimated Delivery Times:", text: "Displayed delivery estimates (e.g., \"25–35 mins\") reflect kitchen preparation and average transit time. Delays may occur during peak dining hours or heavy traffic." },
      { prefix: "4.2 Accurate Delivery Information:", text: "Customers must supply an accurate address, contact number, and building instructions. If delivery cannot be completed due to unreachable contact or address refusal after arrival, the order will be marked complete and is non-refundable." },
      { prefix: "4.3 Force Majeure:", text: "FoodNinja shall not be held liable for delivery delays or failures arising from severe weather (heavy rainfall, waterlogging), civic unrest, road blockades, or government-imposed curfews." }
    ]
  },
  {
    num: "05",
    title: "Cancellations, Missing Items & Kitchen Refund Policy",
    items: [
      { prefix: "5.1 Cancellation Window:", text: "Because raw ingredients are fired immediately upon order arrival, cancellations are strictly permitted within 60 seconds of order placement. Once cooking begins, orders cannot be canceled." },
      { prefix: "5.2 Damaged or Incorrect Dishes:", text: "If your delivery arrives damaged, tampered, or missing an item, report the issue via our Help Center with a photo within two (2) hours of delivery. Verified claims receive an immediate replacement dish or full refund." },
      { prefix: "5.3 Refund Timeline:", text: "Approved refunds are credited directly to your original payment method within 3 to 5 business days." }
    ]
  },
  {
    num: "06",
    title: "Limitation of Legal Liability & Total Cap",
    items: [
      { prefix: "6.1 Consequential Damages Waiver:", text: "To the maximum extent permitted by applicable law, FoodNinja, its culinary team, officers, and employees shall not be liable for any indirect, punitive, or consequential damages." }
    ],
    highlightBox: "6.2 STRICT LIABILITY CAP: FOODNINJA'S ENTIRE AGGREGATE LIABILITY ARISING FROM ANY ORDER DISPUTE SHALL BE STRICTLY LIMITED TO: (A) REPLACING THE AFFECTED DISH AT NO EXTRA CHARGE; OR (B) REFUNDING THE EXACT AMOUNT PAID FOR THAT ORDER."
  },
  {
    num: "07",
    title: "Intellectual Property & Proprietary Recipes",
    rawContent: "The FoodNinja name, brand logos, custom UI design, proprietary culinary recipe formulations, dish images, and digital code are the proprietary intellectual property of FoodNinja Technologies. Unauthorized reproduction or commercial imitation is strictly prohibited."
  },
  {
    num: "08",
    title: "Governing Law & Dispute Resolution",
    items: [
      { prefix: "8.1 Governing Law:", text: "These terms shall be governed by and interpreted in accordance with the substantive laws of the Republic of India." },
      { prefix: "8.2 Amicable Resolution & Jurisdiction:", text: "Customer complaints are resolved directly through our customer support desk. In the unlikely event of an unresolved legal claim, exclusive jurisdiction shall lie with the competent courts of New Delhi, India." }
    ]
  }
];

const TermsPage = () => (
  <LegalDocumentLayout
    title="Terms & Conditions of Service"
    subtitle="FoodNinja Restaurant & Kitchen • Customer Operating Agreement"
    badgeText="Last Updated: October 2025"
    introParagraphs={[
      { text: "Welcome to FoodNinja. We operate a direct chef-crafted restaurant and gourmet kitchen offering fresh artisan pizzas, aromatic dum biryanis, gourmet burgers, salads, and chilled beverages delivered fresh to your doorstep." },
      { text: "By creating an account, browsing our menu, or ordering meals, you confirm that you accept and agree to be bound by these service terms.", bold: true }
    ]}
    sections={TERMS_SECTIONS}
    grievance={{
      num: "09",
      title: "Customer Care & Statutory Grievance Officer",
      lead: "In compliance with the Consumer Protection (E-Commerce) Rules, 2020:",
      designationLabel: "Desk",
      designationValue: "Customer Care & Grievance Redressal Officer",
      entityLabel: "Restaurant Entity",
      addressLabel: "Kitchen Hub",
      turnaroundLabel: "Turnaround",
      turnaroundValue: "Acknowledgment within 24–48 hours; prompt resolution within 7 working days.",
    }}
    footerPrompt="Have questions about ingredients or orders? Visit our"
    renderSectionContent={(sec) => (
      <>
        {sec.rawContent && <p>{sec.rawContent}</p>}
        {sec.items?.map((item, idx) => (
          <p key={idx}><strong>{item.prefix}</strong> {item.text}</p>
        ))}
        {sec.highlightBox && (
          <div className="rounded-xl bg-[#f0f9ff] border border-sky-200/80 p-3.5 text-xs text-sky-950 font-semibold">
            {sec.highlightBox}
          </div>
        )}
      </>
    )}
  />
);

export default TermsPage;
