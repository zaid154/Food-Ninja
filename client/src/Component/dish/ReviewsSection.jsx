import { Link } from "react-router-dom";
import { RevealSection } from "../MotionPrimitives";

const RATING_LABELS = { 5: "5 - Excellent", 4: "4 - Very Good", 3: "3 - Average", 2: "2 - Fair", 1: "1 - Poor" };

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return "Recently";
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const DishReviewsSection = ({
  product,
  mainDishImg,
  displayRating,
  hasNumericRating,
  ratingCountLabel,
  writtenReviewCount,
  historicalRatingCount,
  eligibility,
  displayName,
  price,
  reviews,
  showReviewForm,
  setShowReviewForm,
  reviewRating,
  setReviewRating,
  reviewComment,
  setReviewComment,
  submittingReview,
  reviewSuccess,
  setReviewSuccess,
  reviewError,
  setReviewError,
  onSubmitReview,
  onAddToCart,
}) => {
  const eligibilityCards = {
    not_logged_in: {
      title: "Have you ordered this dish?",
      desc: "Log in with your FoodNinja account to verify your delivery and write a review.",
      action: (
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-bold text-xs transition shrink-0 self-start sm:self-auto active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
        >
          <span>Log In to Review</span>
          <span aria-hidden="true">→</span>
        </Link>
      ),
    },
    order_pending: {
      title: "Your order is on the way!",
      desc: eligibility.message,
      action: eligibility.orderId && (
        <Link
          to={`/orders/${eligibility.orderId}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition shrink-0 self-start sm:self-auto active:scale-95"
        >
          <span>Track Order</span>
          <span aria-hidden="true">→</span>
        </Link>
      ),
    },
    not_ordered: {
      title: "Taste it before reviewing!",
      desc: "Written reviews unlock once your order for this dish is delivered.",
      action: (
          <button
          type="button"
          onClick={onAddToCart}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-bold text-xs transition shrink-0 self-start sm:self-auto cursor-pointer active:scale-95"
        >
          Order Now (₹{price})
        </button>
      ),
    },
  };

  return (
    <RevealSection y={18} duration={0.45} id="customer-reviews" className="mb-8">
      <div className="mb-5 pb-3 border-b border-slate-100 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-black text-slate-900">Customer Reviews</h2>
          {eligibility.eligible ? (
            <button
              type="button"
              onClick={() => {
                setShowReviewForm(!showReviewForm);
                setReviewError("");
                setReviewSuccess("");
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-[11px] sm:text-xs font-bold transition cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <span>{showReviewForm ? "Close Form" : "Rate & Review (Verified Buyer)"}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] sm:text-[11px] font-semibold whitespace-nowrap">
              Review unlocked on Delivery
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasNumericRating && (
            <span className="text-sm tracking-tight" aria-hidden="true">
              <span className="text-amber-500">{"★".repeat(Math.round(Number(displayRating)))}</span>
              <span className="text-slate-200">{"★".repeat(Math.max(0, 5 - Math.round(Number(displayRating))))}</span>
            </span>
          )}
          <span className="text-xs font-bold text-slate-800">
            {hasNumericRating ? `${displayRating} out of 5` : "Not yet rated"}
          </span>
          <span className="text-xs text-slate-400">
            ({ratingCountLabel}
            {writtenReviewCount === 0 && historicalRatingCount > 0 ? " • 0 written reviews yet" : ""})
          </span>
        </div>
      </div>

      {!eligibility.eligible && !eligibility.checking && eligibilityCards[eligibility.reason] && (
        <div className="mb-5 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 to-red-50/30 p-4 sm:p-5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-slate-900">{eligibilityCards[eligibility.reason].title}</p>
            <p className="text-slate-500 text-[11px] mt-0.5">{eligibilityCards[eligibility.reason].desc}</p>
          </div>
          {eligibilityCards[eligibility.reason].action}
        </div>
      )}

      {showReviewForm && eligibility.eligible && (
        <form onSubmit={onSubmitReview} className="mb-6 rounded-2xl border border-red-200 bg-red-50/40 p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Write your review for {product.name}</h3>
          {reviewSuccess && (
            <div className="rounded-xl bg-red-100 border border-red-300 px-3.5 py-2 text-xs font-semibold text-red-800">
              {reviewSuccess}
            </div>
          )}
          {reviewError && (
            <div className="rounded-xl bg-rose-100 border border-rose-300 px-3.5 py-2 text-xs font-semibold text-rose-800">
              {reviewError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`text-2xl transition cursor-pointer ${
 star <= reviewRating ? "text-amber-400 hover:text-amber-500 scale-105" : "text-slate-300 hover:text-amber-300"
 }`}
                  title={`${star} stars`}
                >
                  ★
                </button>
              ))}
              <span className="text-xs font-medium text-slate-600 ml-2">{RATING_LABELS[reviewRating]}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Reviewing as</label>
            <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-white px-3.5 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white uppercase shrink-0">
                {(displayName || "U").charAt(0)}
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{displayName}</span>
                  <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[9px] font-semibold text-red-800">
                    Verified Buyer
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">Posting review with verified purchase badge</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Review</label>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share what you liked about the taste, portion size, and packaging..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 resize-none"
              required
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button type="submit" disabled={submittingReview} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer">
              {submittingReview ? (
                <>
                  <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                "Submit Review"
              )}
            </button>
            <button type="button" onClick={() => setShowReviewForm(false)} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-xs font-semibold transition cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {reviews.length > 0 ? (
        <div className="space-y-3">
          {reviews.map((rev, idx) => (
            <div key={rev._id || idx} className="rounded-2xl border border-slate-200/75 bg-[#fbfcfc] p-3.5 sm:p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white uppercase">
                    {(rev.userName || "U").charAt(0)}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h4 className="text-xs font-bold text-slate-900 leading-none">{rev.userName}</h4>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-semibold text-red-700 border border-red-100">
                        Verified Customer
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-amber-500 text-xs tracking-wider">
                        {"★".repeat(rev.rating || 5)}
                        {"☆".repeat(5 - (rev.rating || 5))}
                      </span>
                      <span className="text-[10px] text-slate-400">{formatTimeAgo(rev.createdAt)}</span>
                    </div>
                  </div>
                </div>
                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                  <img src={mainDishImg} alt="" className="h-full w-full object-cover" />
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-6 sm:p-7 text-center">
          <h4 className="text-xs font-bold text-slate-800">No written reviews yet for {product.name}</h4>
          <p className="text-[11px] text-slate-500 max-w-md mx-auto mt-1">
            {eligibility.eligible
              ? "Your order was delivered — share your feedback with fellow FoodNinja diners!"
              : "Written reviews come exclusively from verified customers who have received this dish."}
          </p>
          {eligibility.eligible && !showReviewForm && (
            <button
              type="button"
              onClick={() => setShowReviewForm(true)}
              className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold transition cursor-pointer"
            >
              Write the First Review
            </button>
          )}
        </div>
      )}
    </RevealSection>
  );
};

export default DishReviewsSection;
