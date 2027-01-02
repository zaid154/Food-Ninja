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
    <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 mb-6 w-full sm:w-auto">
      {[
        { id: "description", label: "Description" },
        { id: "ingredients", label: "Ingredients" },
        { id: "reviews", label: `Reviews (${writtenReviewCount})` },
      ].map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onTabChange(tab.id)}
          className={`relative rounded-lg px-2 sm:px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
 activeTab === tab.id ? "text-slate-900" : "text-slate-500 hover:text-slate-800"
 }`}
        >
          {activeTab === tab.id && (
            <m.span
              layoutId="dish-detail-tab-indicator"
              transition={FN_SPRING}
              className="absolute inset-0 rounded-lg bg-white shadow-xs"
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
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-50 text-[10px] font-bold text-red-700 border border-red-200" aria-hidden="true">✓</span>
                    <span className="leading-relaxed">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  {nutritionRows.length > 0 ? "Nutrition & Kitchen Details" : "Kitchen Details"}
                </h3>
                {nutritionRows.length > 0 && nutritionScope && (
                  <span className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {nutritionScope}
                  </span>
                )}
              </div>
              {nutritionRows.length > 0 && (
                <div className="mb-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {nutritionRows.map(({ label, value, unit }) => (
                    <div key={label} className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-center">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</div>
                      <div className="mt-0.5 text-xs font-black text-slate-900 tabular-nums">{value} {unit}</div>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-xs divide-y divide-slate-100">
                {dishSpecsRows.map(({ label, val, tabular }) => {
                  const parts = typeof val === "string" && val.includes(" · ")
                    ? val.split(" · ").map((s) => s.trim()).filter(Boolean)
                    : null;
                  const isLongVal = Boolean(parts) || String(val || "").length > 28;
                  return (
                    <div
                      key={label}
                      className={
                        isLongVal
                          ? "flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 py-2.5"
                          : "flex items-center justify-between gap-4 py-2"
                      }
                    >
                      <span className="shrink-0 whitespace-nowrap text-slate-500">{label}</span>
                      {parts ? (
                        <div className="flex flex-wrap gap-1.5 sm:justify-end">
                          {parts.map((part) => (
                            <span
                              key={part}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-800 whitespace-nowrap"
                            >
                              {part}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className={`font-bold text-slate-900 ${isLongVal ? "sm:text-right leading-relaxed" : "text-right"}${tabular ? " tabular-nums" : ""}`}>
                          {val}
                        </span>
                      )}
                    </div>
                  );
                })}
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
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs text-xs text-slate-600"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-slate-900">Fresh Ingredients</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">Hand-picked kitchen ingredients prepared fresh for this dish</p>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700">
              {ingredientsList.length} items
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ingredientsList.map((ing, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 transition hover:border-slate-300 hover:bg-white"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-red-50 border border-red-200 text-[10px] font-bold text-red-700 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-semibold text-slate-800">{ing}</span>
              </div>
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
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-black text-slate-900">
                {displayRating === "New" ? "No ratings yet" : `${displayRating} / 5 Rating`}
              </span>
              <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white px-4 py-2.5 text-xs font-bold transition cursor-pointer self-start sm:self-auto"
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
