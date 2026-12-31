import { useState, useEffect, useContext } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addCart, removeCart } from "../utils/cartSlice";
import { addWishlist, removeWishlist } from "../utils/wishlistSlice";
import { API_BASE_URL, getDishFallbackImage } from "../utils/Constants";
import { getPortionOptions, getNutritionMultiplier } from "../utils/orderPricing";
import { authFetch, getAuthToken, getStoredUser } from "../utils/authClient";
import UserContext from "./Usercontext";
import { RevealSection } from "./MotionPrimitives";
import { useToast } from "./ToastContext";
import DishHero from "./dish/Hero";
import DishTabs from "./dish/Tabs";
import DishReviewsSection from "./dish/ReviewsSection";

const DEFAULT_ELIGIBILITY = {
  checking: true,
  eligible: false,
  reason: "not_logged_in",
  message: "",
  orderId: null,
};

const toList = (val, sep = /[,;\n|]+|\s{2,}/) =>
  (Array.isArray(val) ? val : String(val || "").split(sep))
    .map((item) => String(item || "").trim())
    .filter(Boolean);

const getRatingSummary = (reviews, dish) => {
  const reviewCount = reviews.length;
  const baseCount = Number(dish.reviewCount) || 0;

  let avg = null;
  if (reviewCount > 0) {
    avg = reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount;
  } else if (Number(dish.rating) > 0) {
    avg = Number(dish.rating);
  }

  let ratingLabel = "No reviews yet";
  if (reviewCount > 0) {
    ratingLabel = `${reviewCount} verified ${reviewCount === 1 ? "review" : "reviews"}`;
  } else if (baseCount > 0) {
    ratingLabel = `${baseCount} ratings`;
  }

  return {
    reviewCount,
    baseCount,
    hasRating: avg !== null,
    displayRating: avg !== null ? avg.toFixed(1) : "New",
    ratingLabel,
  };
};

const buildFallbackHighlights = (dish, isVeg, prepTime, portions) => {
  const cuisinePart = dish.cuisine ? `${dish.cuisine} ` : "";
  const categoryPart = dish.category ? `${dish.category} ` : "";
  const portionLine = portions.length
    ? `Available in ${portions.map((option) => option.label).join(", ")}`
    : "Packed in sealed food-grade containers";

  return [
    `Freshly cooked ${cuisinePart}${categoryPart}dish`,
    `Prepared in the ${isVeg ? "Vegetarian" : "Non-Vegetarian"} section of our kitchen`,
    `Estimated prep & delivery time: ${prepTime}`,
    dish.servingInfo || portionLine,
  ];
};

const DishSkeleton = () => (
  <div aria-busy="true" aria-label="Loading dish" className="min-h-[75vh] bg-white px-4 py-8 sm:px-6">
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start">
      <div className="lg:col-span-6 h-[260px] sm:h-[340px] lg:h-[420px] rounded-2xl sm:rounded-3xl skeleton" />
      <div className="lg:col-span-6 space-y-4 py-2">
        <div className="h-5 w-40 rounded-lg skeleton" />
        <div className="h-10 w-3/4 rounded-xl skeleton" />
        <div className="h-5 w-1/2 rounded-lg skeleton" />
        <div className="h-24 rounded-2xl skeleton" />
        <div className="h-16 rounded-2xl skeleton" />
      </div>
    </div>
  </div>
);

const DishPage = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const dispatch = useDispatch();
  const { user } = useContext(UserContext);
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("description");
  const [portion, setPortion] = useState("Full");
  const [reviews, setReviews] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [dishState, setDishState] = useState({ id: null, dish: null, loading: true });
  const [reviewEligibility, setReviewEligibility] = useState(DEFAULT_ELIGIBILITY);

  const savedUser = getStoredUser() || {};
  const rawName = user?.name || savedUser.name || "Customer";
  const displayName = rawName.includes(" ") ? rawName.trim() : rawName.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
  const email = (savedUser.email || user?.email || "").trim().toLowerCase();

  const cartItems = useSelector((s) => s.cart.item);
  const wishlist = useSelector((s) => s.wishlist.item);

  useEffect(() => {
    window.scrollTo?.(0, 0);
    const reqId = String(id ?? "");
    const ctrl = new AbortController();

    setPortion("Full");
    setActiveTab("description");
    setFormOpen(false);
    setReviews([]);
    setReviewError("");
    setReviewSuccess("");
    setReviewEligibility(DEFAULT_ELIGIBILITY);
    setDishState({ id: reqId, dish: null, loading: true });

    if (!id) {
      setDishState({ id: reqId, dish: null, loading: false });
      return () => ctrl.abort();
    }

    fetch(`${API_BASE_URL}/recipes/${encodeURIComponent(id)}`, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const match = data && String(data.id ?? data._id ?? "") === reqId ? data : null;
        setDishState({ id: reqId, dish: match, loading: false });
      })
      .catch((e) => {
        if (e.name !== "AbortError") setDishState({ id: reqId, dish: null, loading: false });
      });

    return () => ctrl.abort();
  }, [id]);

  const navDish = state?.product;
  const navHit = navDish && [navDish.id, navDish._id].some((pid) => String(pid) === String(id));
  const reqHit = dishState.id === String(id ?? "");
  const fetched = reqHit ? dishState.dish : null;
  const dish = navHit ? { ...navDish, ...(fetched || {}) } : fetched;
  const loading = !navHit && (!reqHit || dishState.loading);

  const loadReviews = async (stop = () => false) => {
    if (!dish?.id) return;
    try {
      const res = await fetch(`${API_BASE_URL}/recipes/${dish.id}/reviews`);
      const data = res.ok ? await res.json() : null;
      if (!stop() && data?.success && Array.isArray(data.reviews)) setReviews(data.reviews);
    } catch {}
  };

  useEffect(() => {
    if (!dish?.id) return undefined;
    let isCancelled = false;
    const isStopped = () => isCancelled;
    loadReviews(isStopped);

    const checkEligibility = async () => {
      if (!email && !getAuthToken()) {
        if (!isCancelled) {
          setReviewEligibility({
            ...DEFAULT_ELIGIBILITY,
            checking: false,
            message: "Log in with your registered email to check review eligibility.",
          });
        }
        return;
      }
      try {
        const res = await authFetch(`${API_BASE_URL}/recipes/${dish.id}/review-eligibility`);
        const data = res.ok ? await res.json() : null;
        if (isCancelled) return;
        if (data?.success) {
          setReviewEligibility({
            checking: false,
            eligible: data.eligible,
            reason: data.reason || (data.eligible ? "" : "not_ordered"),
            message: data.message,
            orderId: data.orderId || null,
          });
        } else {
          setReviewEligibility({
            checking: false,
            eligible: false,
            reason: "not_ordered",
            message: "Only verified customers who have ordered and received this dish can write a review.",
            orderId: null,
          });
        }
      } catch {
        if (!isCancelled) {
          setReviewEligibility({
            checking: false,
            eligible: false,
            reason: "error",
            message: "Only verified buyers with a delivered order can write a review.",
            orderId: null,
          });
        }
      }
    };

    checkEligibility();
    return () => { isCancelled = true; };
  }, [dish?.id, email]);

  if (!dish) {
    if (loading) return <DishSkeleton />;
    return (
      <section className="flex min-h-[70vh] items-center justify-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dish unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">This dish could not be found. Please choose another item from the menu.</p>
          <Link to="/menu" className="mt-5 btn-primary rounded-xl">Back to FoodNinja Menu</Link>
        </div>
      </section>
    );
  }

  const img = dish.image || getDishFallbackImage(800);
  const portions = getPortionOptions(dish, { fullFirst: true });
  const activePortion = portions.find((o) => o.value === portion) || portions[0];
  const portionKey = dish.hasPortions ? activePortion?.value || "Full" : "";
  const price = activePortion?.price || dish.price || 150;
  const cartQty = cartItems.find((i) => String(i.id) === String(dish.id) && (i.portionSize || (i.hasPortions ? "Full" : "")) === portionKey)?.quantity || 0;
  const isLiked = wishlist.some((i) => String(i.id) === String(dish.id));
  const isVeg = dish.dietary !== "Non-Veg" && dish.isVeg !== false;
  const prepTime = dish.deliveryTime || "25–35 mins";

  const { reviewCount, baseCount, hasRating, displayRating, ratingLabel } = getRatingSummary(reviews, dish);

  const ingredients = dish.ingredients
    ? toList(dish.ingredients)
    : ["Fresh vegetables and herbs", "House spice blend", "Cooking oil"];
  const features = toList(dish.keyFeatures, /[\n,]+/);
  const highlights = features.length ? features : buildFallbackHighlights(dish, isVeg, prepTime, portions);
  const nutritionScale = getNutritionMultiplier(dish, portionKey);
  const nutrition = [
    { label: "Energy", value: dish.caloriesPerServing, unit: "kcal" },
    { label: "Protein", value: dish.proteinGrams, unit: "g" },
    { label: "Carbs", value: dish.carbsGrams, unit: "g" },
    { label: "Fat", value: dish.fatGrams, unit: "g" },
  ]
    .filter((n) => n.value !== null && n.value !== undefined && n.value !== "" && Number.isFinite(Number(n.value)))
    .map((n) => ({ ...n, value: Math.max(1, Math.round(Number(n.value) * nutritionScale)) }));
  const nutritionScope = dish.hasPortions ? activePortion?.label || "Full Plate" : "Per Serving";
  const specs = [
    ...(dish.servingInfo ? [{ label: "Serving Size", val: dish.servingInfo }] : []),
    ...(dish.cuisine ? [{ label: "Cuisine", val: dish.cuisine }] : []),
    ...(dish.category ? [{ label: "Category", val: dish.category }] : []),
    { label: "Dietary Zone", val: isVeg ? "Vegetarian" : "Non-Vegetarian" },
    { label: "Est. Delivery", val: prepTime },
  ];

  const addItem = () => {
    const label = dish.hasPortions ? portionKey : "";
    const displayLabel = dish.hasPortions ? activePortion?.label || `${label} Plate` : "";
    dispatch(addCart({ ...dish, price, portionSize: label, portionLabel: displayLabel, caloriesPerServing: dish.caloriesPerServing }));
    showToast({ variant: "cart", title: "Added to Cart", message: displayLabel ? `${dish.name} (${displayLabel})` : dish.name, image: dish.image, actionLabel: "Cart", actionTo: "/cart" });
  };

  const removeItem = () => dispatch(removeCart({ id: dish.id, portionSize: portionKey, hasPortions: Boolean(dish.hasPortions) }));

  const toggleLike = () => {
    if (isLiked) {
      dispatch(removeWishlist(dish.id));
      showToast({ variant: "info", title: "Removed from Favorites", message: dish.name, image: dish.image });
    } else {
      dispatch(addWishlist(dish));
      showToast({ variant: "wishlist", title: "Saved to Favorites", message: dish.name, image: dish.image, actionLabel: "Wishlist", actionTo: "/wishlist" });
    }
  };

  const postReview = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");
    if (!comment.trim()) return setReviewError("Please enter your review comment.");
    try {
      setSaving(true);
      const res = await authFetch(`${API_BASE_URL}/recipes/${dish.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return setReviewError(data.message || "Failed to submit review.");
      setReviewSuccess("Thank you! Your verified review has been submitted.");
      setComment("");
      if (data.review) setReviews((prev) => [data.review, ...prev]);
      else loadReviews();
      setTimeout(() => { setFormOpen(false); setReviewSuccess(""); }, 2000);
    } catch {
      setReviewError("Failed to submit review. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const isHealthy = String(dish.category || "").toLowerCase() === "healthy";
  const catLink = dish.category ? `/menu?category=${encodeURIComponent(dish.category)}` : "/menu";

  return (
    <div className="bg-white pt-3 sm:pt-4 pb-2 sm:pb-4 text-slate-800">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-3 sm:mb-4 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <Link to="/" className="hover:text-red-700">Home</Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <Link to="/menu" className="hover:text-red-700">Menu</Link>
          {dish.category && (
            <>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <Link to={catLink} className="hover:text-red-700">{dish.category}</Link>
            </>
          )}
          <span aria-hidden="true" className="text-slate-300">/</span>
          <span className="font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-xs">{dish.name}</span>
        </nav>

        <DishHero
          product={dish}
          mainDishImg={img}
          isVegDish={isVeg}
          isLiked={isLiked}
          onLike={toggleLike}
          displayRating={displayRating}
          hasNumericRating={hasRating}
          ratingCountLabel={ratingLabel}
          prepTimeText={prepTime}
          portionOptions={portions}
          portionKey={portionKey}
          selectedPortionOption={activePortion}
          onSelectPortion={setPortion}
          price={price}
          cartQty={cartQty}
          onAddToCart={addItem}
          onRemoveFromCart={removeItem}
        />

        <DishTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          writtenReviewCount={reviewCount}
          highlightItems={highlights}
          nutritionRows={nutrition}
          nutritionScope={nutritionScope}
          dishSpecsRows={specs}
          ingredientsList={ingredients}
          displayRating={displayRating}
          ratingCountLabel={ratingLabel}
          eligibilityEligible={reviewEligibility.eligible}
          onScrollToReviews={() => document.getElementById("customer-reviews")?.scrollIntoView?.({ behavior: "smooth" })}
        />

        <DishReviewsSection
          product={dish}
          mainDishImg={img}
          displayRating={displayRating}
          hasNumericRating={hasRating}
          ratingCountLabel={ratingLabel}
          writtenReviewCount={reviewCount}
          historicalRatingCount={baseCount}
          eligibility={reviewEligibility}
          displayName={displayName}
          price={price}
          reviews={reviews}
          showReviewForm={formOpen}
          setShowReviewForm={setFormOpen}
          reviewRating={rating}
          setReviewRating={setRating}
          reviewComment={comment}
          setReviewComment={setComment}
          submittingReview={saving}
          reviewSuccess={reviewSuccess}
          setReviewSuccess={setReviewSuccess}
          reviewError={reviewError}
          setReviewError={setReviewError}
          onSubmitReview={postReview}
          onAddToCart={addItem}
        />

        <RevealSection y={16} duration={0.45} className="rounded-2xl bg-[#fff5f6] border border-rose-200/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-black text-slate-900">
              {isHealthy ? "Craving more healthy choices?" : dish.category ? `Explore more ${dish.category} & signature dishes` : "Craving more signature flavors?"}
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              {isHealthy ? "Browse balanced bowls and lighter meals cooked fresh in our kitchen." : "Browse 300 freshly prepared dishes across 20 categories."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {dish.category && <Link to={catLink} className="btn-secondary rounded-xl border-[#E23744] text-[#E23744] hover:bg-rose-50">More {dish.category} →</Link>}
            <Link to="/menu" className="btn-primary rounded-xl px-4 py-2 bg-[#E23744] hover:bg-[#c81e2b]">Browse Full Menu →</Link>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};

export default DishPage;
