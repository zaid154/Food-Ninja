import { AnimatePresence, FN_EASE, FN_SPRING, m } from "../MotionPrimitives";

const DishTabs = ({
  activeTab,
  onTabChange,
  writtenReviewCount,
  highlightItems,
  nutritionRows,
  nutritionScope,
  dishSpecsRows,
  ingredientsList,
  displayRating,
  ratingCountLabel,
  eligibilityEligible,
  onScrollToReviews,
}) => (
  <m.section
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay: 0.12, ease: FN_EASE }}
    className="pt-4 pb-8 border-b border-slate-100 mb-8"
  >
    <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 mb-6 overflow-x-auto max-w-full scrollbar-none">
      {[
        { id: "description", label: "Description" },
        { id: "ingredients", label: "Ingredients" },
        { id: "reviews", label: `Reviews (${writtenReviewCount})` },
      ].map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onTabChange(tab.id)}
          className={`relative rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
 activeTab === tab.id ? "text-white" : "text-slate-600 hover:text-slate-900"
 }`}
        >
          {activeTab === tab.id && (
            <m.span
              layoutId="dish-detail-tab-indicator"
              transition={FN_SPRING}
              className="absolute inset-0 rounded-lg bg-slate-900 shadow-xs"
            />
          )}
          <span className="relative z-10">{tab.label}</span>
        </button>
      ))}
    </div>

    <AnimatePresence mode="wait">
      {activeTab === "description" && (
        <m.div
          key="tab-description"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: FN_EASE }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-black text-slate-900 mb-3">Dish Highlights</h3>
              <ul className="space-y-2.5 text-xs text-slate-600">
                {highlightItems.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700 border border-emerald-200" aria-hidden="true">✓</span>
                    <span className="leading-relaxed">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  {nutritionRows.length > 0 ? "Nutrition & Kitchen Details" : "Kitchen Details"}
                </h3>
                {nutritionRows.length > 0 && nutritionScope && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    {nutritionScope}
                  </span>
                )}
              </div>
              <div className="text-xs divide-y divide-slate-100">
                {[
                  ...nutritionRows.map(({ label, value, unit }) => ({ label, val: `${value} ${unit}`, tabular: true })),
                  ...dishSpecsRows,
                ].map(({ label, val, tabular }) => (
                  <div key={label} className="flex items-center justify-between py-2">
                    <span className="text-slate-600">{label}</span>
                    <span className={`font-bold text-slate-900${tabular ? " tabular-nums" : ""}`}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </m.div>
      )}

      {activeTab === "ingredients" && (
        <m.div
          key="tab-ingredients"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: FN_EASE }}
          className="rounded-xl border border-slate-200/75 bg-slate-50 p-4 text-xs text-slate-600"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Fresh Ingredients</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">Key ingredients used in this dish</p>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
              {ingredientsList.length} items
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ingredientsList.map((ing, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 font-medium text-slate-700"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                {ing}
              </span>
            ))}
          </div>
        </m.div>
      )}

      {activeTab === "reviews" && (
        <m.div
          key="tab-reviews"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: FN_EASE }}
          className="rounded-xl border border-slate-200/75 bg-slate-50 p-4 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-slate-900">
                {displayRating === "New" ? "No ratings yet" : `${displayRating} / 5 Rating`}
              </span>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                {ratingCountLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {writtenReviewCount > 0
                ? `Featuring ${writtenReviewCount} verified buyer ${writtenReviewCount === 1 ? "review" : "reviews"} below.`
                : "Only verified customers who receive this dish can submit written feedback."}
            </p>
          </div>
          <button
            type="button"
            onClick={onScrollToReviews}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-bold transition cursor-pointer self-start sm:self-auto"
          >
            <span>{eligibilityEligible ? "Write a Review" : "View Customer Reviews"}</span>
            <span aria-hidden="true">↓</span>
          </button>
        </m.div>
      )}
    </AnimatePresence>
  </m.section>
);

export default DishTabs;
