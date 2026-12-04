import { useState, useEffect, useContext } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addCart, removeCart } from "../utils/cartSlice";
import { addWishlist, removeWishlist } from "../utils/wishlistSlice";
import { API_BASE_URL } from "../utils/Constants";
import { authFetch, getAuthToken } from "../utils/authClient";
import UserContext from "./Usercontext";
import { AnimatePresence, FN_EASE, FN_SPRING, FN_SPRING_BOUNCY, RevealSection, m } from "./MotionPrimitives";
import { useToast } from "./ToastContext";

const getLoggedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("loggedUser") || "{}");
  } catch {
    return {};
  }
};

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return "Recently";
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const RATING_LABELS = { 5: "5 - Excellent", 4: "4 - Very Good", 3: "3 - Average", 2: "2 - Fair", 1: "1 - Poor" };

const DishPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useContext(UserContext);
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("description");
  const [selectedPortion, setSelectedPortion] = useState("Full");
  const [reviews, setReviews] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [dishRequest, setDishRequest] = useState({ id: null, product: null, loading: true });
  const [eligibility, setEligibility] = useState({
    checking: true,
    eligible: false,
    reason: "not_logged_in",
    message: "",
    orderId: null,
  });

  const rawName = user?.name || getLoggedUser().name || "Customer";
  const displayName = rawName.includes(" ") ? rawName.trim() : rawName.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
  const userEmail = (getLoggedUser().email || user?.email || "").trim().toLowerCase();

  useEffect(() => {
    try {
      const stored = localStorage.getItem("loggedUser");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.name && !parsed.name.includes(" ") && /([a-z])([A-Z])/.test(parsed.name)) {
          parsed.name = parsed.name.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
          localStorage.setItem("loggedUser", JSON.stringify(parsed));
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
    const requestId = String(id ?? "");
    setSelectedPortion("Full");
    setActiveTab("description");
    setShowReviewForm(false);
    const controller = new AbortController();
    setDishRequest({ id: requestId, product: null, loading: true });

    (async () => {
      try {
        if (!id) return setDishRequest({ id: requestId, product: null, loading: false });
        const res = await fetch(`${API_BASE_URL}/recipes/${encodeURIComponent(id)}`, { signal: controller.signal });
        if (res.ok) {
          const json = await res.json();
          if (String(json?.id ?? json?._id ?? "") === requestId) {
            return setDishRequest({ id: requestId, product: json, loading: false });
          }
        }
        setDishRequest({ id: requestId, product: null, loading: false });
      } catch (err) {
        if (err.name !== "AbortError") setDishRequest({ id: requestId, product: null, loading: false });
      }
    })();
    return () => controller.abort();
  }, [id]);

  const cartItems = useSelector((store) => store.cart.item);
  const wishlistItems = useSelector((store) => store.wishlist.item);

  const navProduct = location.state?.product;
  const navMatches = navProduct && [navProduct.id, navProduct._id].some((pid) => String(pid) === String(id));
  const reqMatches = dishRequest.id === String(id ?? "");
  const directProduct = reqMatches ? dishRequest.product : null;
  const product = navMatches ? { ...navProduct, ...(directProduct || {}) } : directProduct;
  const loadingDish = !navMatches && (!reqMatches || dishRequest.loading);

  const fetchReviews = async () => {
    if (!product?.id) return;
    try {
      const res = await fetch(`${API_BASE_URL}/recipes/${product.id}/reviews`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.reviews)) setReviews(json.reviews);
      }
    } catch {}
  };

  const checkEligibility = async () => {
    if (!product?.id) return;
    try {
      if (userEmail || getAuthToken()) {
        const res = await authFetch(`${API_BASE_URL}/recipes/${product.id}/review-eligibility`);
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            return setEligibility({
              checking: false,
              eligible: json.eligible,
              reason: json.reason || (json.eligible ? "" : "not_ordered"),
              message: json.message,
              orderId: json.orderId || null,
            });
          }
        }
      }

      setEligibility({
        checking: false,
        eligible: false,
        reason: userEmail ? "not_ordered" : "not_logged_in",
        message: userEmail
          ? "Only verified customers who have ordered and received this dish can write a review."
          : "Log in with your registered email to check review eligibility.",
        orderId: null,
      });
    } catch {
      setEligibility({
        checking: false,
        eligible: false,
        reason: "error",
        message: "Only verified buyers with a delivered order can write a review.",
        orderId: null,
      });
    }
  };

  useEffect(() => {
    fetchReviews();
    checkEligibility();
  }, [product?.id, userEmail]);

  if (!product) {
    if (loadingDish) {
      return (
        <div aria-busy="true" aria-label="Loading dish" className="min-h-[75vh] bg-white px-4 py-8 sm:px-6">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="h-[340px] rounded-3xl skeleton sm:h-[400px]" />
            <div className="space-y-4 py-2">
              <div className="h-5 w-40 rounded-lg skeleton" />
              <div className="h-10 w-3/4 rounded-xl skeleton" />
              <div className="h-5 w-1/2 rounded-lg skeleton" />
              <div className="h-24 rounded-2xl skeleton" />
              <div className="h-16 rounded-2xl skeleton" />
            </div>
          </div>
        </div>
      );
    }
    return (
      <section className="flex min-h-[70vh] items-center justify-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dish unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">This dish could not be found. Please choose another item from the menu.</p>
          <Link
            to="/menu"
            className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 transition shadow-xs"
          >
            Back to FoodNinja Menu
          </Link>
        </div>
      </section>
    );
  }

  const mainDishImg =
    product.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80";
  const portionOptions = product.hasPortions
    ? [
        { value: "Full", label: "Full Plate", price: Number(product.price) },
        ...(Number(product.halfPrice) > 0 ? [{ value: "Half", label: "Half Plate", price: Number(product.halfPrice) }] : []),
        ...(Number(product.quarterPrice) > 0
          ? [{ value: "Quarter", label: "Quarter Plate", price: Number(product.quarterPrice) }]
          : []),
      ]
    : [];
  const selectedPortionOption = portionOptions.find((o) => o.value === selectedPortion) || portionOptions[0];
  const portionKey = product.hasPortions ? selectedPortionOption?.value || "Full" : "";
  const inCart = cartItems.find(
    (i) => String(i.id) === String(product.id) && (i.portionSize || (i.hasPortions ? "Full" : "")) === portionKey
  );
  const cartQty = inCart ? inCart.quantity : 0;
  const isLiked = wishlistItems.some((i) => String(i.id) === String(product.id));
  const price = selectedPortionOption?.price || product.price || 150;
  const isVegDish = product.dietary !== "Non-Veg" && product.isVeg !== false;
  const prepTimeText = product.deliveryTime || "25–35 mins";

  const writtenReviewCount = reviews.length;
  const historicalRatingCount = Number(product.reviewCount) || 0;
  const displayRating =
    writtenReviewCount > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / writtenReviewCount).toFixed(1)
      : product.rating
      ? Number(product.rating).toFixed(1)
      : "4.3";
  const ratingCountLabel =
    writtenReviewCount > 0
      ? `${writtenReviewCount} verified ${writtenReviewCount === 1 ? "review" : "reviews"}`
      : historicalRatingCount > 0
      ? `${historicalRatingCount} ratings`
      : "Rated by FoodNinja diners";

  // Split string ingredients on explicit delimiters only so multi-word ingredients remain intact
  const ingredientsList = product.ingredients
    ? (Array.isArray(product.ingredients)
        ? product.ingredients
        : String(product.ingredients).split(/[,;\n|]+|\s{2,}/))
        .map((s) => String(s || "").trim())
        .filter(Boolean)
    : ["Fresh Farm Ingredients", "Handcrafted Spices", "Cold-Pressed Oil", "Chef Special Blend"];

  const rawFeatures = Array.isArray(product.keyFeatures)
    ? product.keyFeatures.filter(Boolean)
    : String(product.keyFeatures || "")
        .split(/[\n,]+/)
        .map((f) => f.trim())
        .filter(Boolean);

  const highlightItems =
    rawFeatures.length > 0
      ? rawFeatures
      : [
          `Freshly prepared ${product.cuisine ? `${product.cuisine} ` : ""}${product.category ? `${product.category} ` : ""}recipe cooked to order`,
          `Dedicated ${isVegDish ? "100% Vegetarian" : "segregated Non-Vegetarian"} kitchen zone`,
          `Estimated preparation & express dispatch in ${prepTimeText}`,
          product.servingInfo
            ? product.servingInfo
            : portionOptions.length > 0
            ? `Available in ${portionOptions.map((o) => o.label).join(", ")}`
            : "Sealed hot in tamper-evident thermal packaging",
        ];

  const nutritionRows = [
    { label: "Energy", value: product.caloriesPerServing, unit: "kcal" },
    { label: "Protein", value: product.proteinGrams, unit: "g" },
    { label: "Carbs", value: product.carbsGrams, unit: "g" },
    { label: "Fat", value: product.fatGrams, unit: "g" },
  ].filter(({ value }) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)));

  const dishSpecsRows = [
    ...(product.cuisine ? [{ label: "Cuisine", val: product.cuisine }] : []),
    ...(product.category ? [{ label: "Category", val: product.category }] : []),
    { label: "Dietary Zone", val: isVegDish ? "Vegetarian" : "Non-Vegetarian" },
    { label: "Dispatch ETA", val: prepTimeText },
  ];

  const handleAddToCart = () => {
    const selectedLabel = product.hasPortions ? portionKey : "";
    dispatch(addCart({ ...product, price, portionSize: selectedLabel, caloriesPerServing: product.caloriesPerServing }));
    showToast({
      variant: "cart",
      title: "Added to Cart",
      message: selectedLabel ? `${product.name} (${selectedLabel} Plate)` : product.name,
      image: product.image,
      actionLabel: "Cart",
      actionTo: "/cart",
    });
  };

  const handleRemoveFromCart = () => {
    dispatch(removeCart({ id: product.id, portionSize: portionKey, hasPortions: Boolean(product.hasPortions) }));
  };

  const handleLike = () => {
    if (isLiked) {
      dispatch(removeWishlist(product.id));
      showToast({
        variant: "info",
        title: "Removed from Favorites",
        message: product.name,
        image: product.image,
      });
    } else {
      dispatch(addWishlist(product));
      showToast({
        variant: "wishlist",
        title: "Saved to Favorites",
        message: product.name,
        image: product.image,
        actionLabel: "Wishlist",
        actionTo: "/wishlist",
      });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");
    if (!reviewComment.trim()) return setReviewError("Please enter your review comment.");
    try {
      setSubmittingReview(true);
      const res = await authFetch(`${API_BASE_URL}/recipes/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReviewSuccess("Thank you! Your verified review has been submitted.");
        setReviewComment("");
        if (data.review) setReviews((prev) => [data.review, ...prev]);
        else fetchReviews();
        setTimeout(() => {
          setShowReviewForm(false);
          setReviewSuccess("");
        }, 2000);
      } else {
        setReviewError(data.message || "Failed to submit review.");
      }
    } catch {
      setReviewError("Failed to submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const scrollToReviews = () => {
    const target = document.getElementById("customer-reviews");
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const eligibilityCards = {
    not_logged_in: {
      title: "Have you ordered this dish?",
      desc: "Log in with your FoodNinja account to verify your delivery and write a review.",
      action: (
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition shadow-xs shrink-0 self-start sm:self-auto active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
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
          to={`/order/${eligibility.orderId}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition shadow-xs shrink-0 self-start sm:self-auto active:scale-95"
        >
          <span>Track Order</span>
          <span aria-hidden="true">→</span>
        </Link>
      ),
    },
    not_ordered: {
      title: "Taste it before reviewing!",
      desc: "To keep FoodNinja feedback 100% authentic, written reviews unlock once your order is delivered.",
      action: (
        <button
          type="button"
          onClick={handleAddToCart}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition shadow-xs shrink-0 self-start sm:self-auto cursor-pointer active:scale-95"
        >
          Order Now (₹{price})
        </button>
      ),
    },
  };

  const isHealthyCategory = String(product.category || "").toLowerCase() === "healthy";
  const categoryMenuLink = product.category ? `/menu?category=${encodeURIComponent(product.category)}` : "/menu";

  return (
    <div className="bg-white pt-3 sm:pt-4 pb-2 sm:pb-4 text-slate-800">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Compact Breadcrumb */}
        <m.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: FN_EASE }}
          className="mb-3 sm:mb-4 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500"
        >
          <Link to="/" className="hover:text-emerald-700 transition-colors">
            Home
          </Link>
          <span aria-hidden="true" className="text-slate-300">
            /
          </span>
          <Link to="/menu" className="hover:text-emerald-700 transition-colors">
            Menu
          </Link>
          {product.category && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <Link to={categoryMenuLink} className="hover:text-emerald-700 transition-colors">
                {product.category}
              </Link>
            </>
          )}
          <span aria-hidden="true" className="text-slate-300">
            /
          </span>
          <span className="font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
        </m.nav>

        {/* Main Dish Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-7">
          {/* Dish Photo */}
          <m.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.42, ease: FN_EASE }}
            className="lg:col-span-6 w-full flex flex-col"
          >
            <div className="relative w-full h-[300px] sm:h-[360px] lg:h-auto lg:flex-1 lg:min-h-[395px] rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-sm group hover:shadow-md hover:border-emerald-300/80 transition-all duration-300">
              <img
                src={mainDishImg}
                alt={product.name}
                className={`h-full w-full ${
                  product.imageFit === "contain" ? "object-contain p-4 bg-slate-50" : "object-cover"
                } transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100`}
              />
              <m.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.86 }}
                transition={FN_SPRING_BOUNCY}
                onClick={handleLike}
                className={`absolute right-3.5 top-3.5 sm:right-4 sm:top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 backdrop-blur-xs shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                  isLiked ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
                }`}
                title="Save to favorites"
                aria-label="Wishlist"
                aria-pressed={isLiked}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill={isLiked ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
                </svg>
              </m.button>
            </div>
          </m.div>

          {/* Right Action & Pricing Panel */}
          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.06, ease: FN_EASE }}
            className="lg:col-span-6 flex flex-col space-y-3"
          >
            {/* Dietary + Cuisine/Category */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold border shadow-2xs ${
                  isVegDish
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}
              >
                <span
                  className={`flex items-center justify-center h-3.5 w-3.5 rounded-xs border-2 bg-white ${
                    isVegDish ? "border-emerald-600" : "border-rose-600"
                  } p-[1.5px]`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isVegDish ? "bg-emerald-600" : "bg-rose-600"}`} />
                </span>
                <span>{isVegDish ? "Veg" : "Non-Veg"}</span>
              </span>
              {(product.cuisine || product.category) && (
                <span className="text-xs font-semibold text-slate-500">
                  {product.cuisine && product.category
                    ? `${product.cuisine} · ${product.category}`
                    : product.cuisine || product.category}
                </span>
              )}
            </div>

            {/* Dish Name & Metadata Badges (zero orphaned bullets on mobile wrap) */}
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 mt-2 text-[11px]">
                <div className="inline-flex items-center gap-1 font-bold text-white bg-emerald-700 px-2 py-0.5 rounded-md text-[11px] shadow-2xs">
                  <span>{displayRating}</span>
                  <svg className="h-2.5 w-2.5 fill-current text-white" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
                <span className="text-slate-600 font-medium">{ratingCountLabel}</span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-emerald-800 font-semibold">
                  {prepTimeText} prep &amp; delivery
                </span>
                {product.caloriesPerServing && (
                  <span className="inline-flex items-center gap-1 text-slate-700 font-semibold bg-slate-100/90 border border-slate-200/70 px-2 py-0.5 rounded-md">
                    <svg viewBox="0 0 24 24" className="h-3 w-3 text-amber-500" fill="currentColor" aria-hidden="true">
                      <path d="M12 2c.5 2.5 3 4.5 3 8a6 6 0 1 1-12 0c0-3.5 2.5-5.5 3-8a3 3 0 0 0 6 0z" />
                    </svg>
                    <span>{product.caloriesPerServing} kcal</span>
                  </span>
                )}
              </div>
            </div>

            {/* Readable Unclipped Description */}
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              {product.description || "Prepared fresh to order using aromatic herbs and quality ingredients."}
            </p>

            {/* Portion Selection */}
            {portionOptions.length > 0 && (
              <fieldset className="rounded-xl border border-slate-200/90 bg-white p-2.5 shadow-2xs">
                <legend className="px-1.5 text-[11px] font-bold text-slate-800">Choose portion</legend>
                <div className="grid grid-cols-3 gap-2">
                  {portionOptions.map((opt) => {
                    const active = portionKey === opt.value;
                    return (
                      <m.button
                        key={opt.value}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedPortion(opt.value)}
                        aria-pressed={active}
                        className={`relative rounded-lg border px-2 py-2 text-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                          active
                            ? "border-transparent text-emerald-950"
                            : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/30"
                        }`}
                      >
                        {active && (
                          <m.span
                            layoutId="dish-portion-indicator"
                            transition={FN_SPRING}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-lg border-2 border-emerald-600 bg-emerald-50/80 shadow-2xs"
                          />
                        )}
                        <span className="relative z-10 block text-[11px] font-bold whitespace-nowrap">{opt.label}</span>
                        <span className="relative z-10 mt-0.5 block text-xs font-black tabular-nums">₹{opt.price}</span>
                      </m.button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Price & Cart CTA Box */}
            <div className="bg-slate-50/90 rounded-xl p-3 border border-slate-200/80 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <m.span
                    key={price}
                    initial={{ opacity: 0.55, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className="text-2xl font-black text-slate-900 tracking-tight tabular-nums"
                  >
                    ₹{price}
                  </m.span>
                  {product.hasPortions && selectedPortionOption && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 whitespace-nowrap shrink-0">
                      {selectedPortionOption.label}
                    </span>
                  )}
                  {(!product.hasPortions || portionKey === "Full") && Number(product.originalPrice) > price && (
                    <>
                      <span className="text-sm font-semibold text-slate-400 line-through">₹{product.originalPrice}</span>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full whitespace-nowrap">
                        {Math.round(((product.originalPrice - price) / product.originalPrice) * 100)}% OFF
                      </span>
                    </>
                  )}
                </div>
                <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap">
                  GST &amp; packaging at checkout
                </span>
              </div>

              {product.inStock === false ? (
                <div className="flex items-center justify-center rounded-lg bg-slate-200 text-slate-500 px-4 py-2.5 text-xs font-bold shadow-xs">
                  Currently Sold Out
                </div>
              ) : cartQty > 0 ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-2 w-24 shrink-0 shadow-2xs">
                      <button
                        type="button"
                        onClick={handleRemoveFromCart}
                        className="text-base font-bold text-slate-500 hover:text-slate-900 cursor-pointer leading-none"
                        title="Remove one"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <m.span
                        key={cartQty}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={FN_SPRING_BOUNCY}
                        className="text-sm font-black text-slate-900 select-none tabular-nums"
                      >
                        {cartQty}
                      </m.span>
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        className="text-base font-bold text-slate-500 hover:text-slate-900 cursor-pointer leading-none"
                        title="Add one more"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      {cartQty}{" "}
                      {selectedPortionOption
                        ? `${selectedPortionOption.label.replace(" Plate", "")} ${cartQty === 1 ? "Plate" : "Plates"} in cart`
                        : "in cart"}
                    </span>
                  </div>
                  <Link
                    to="/cart"
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline whitespace-nowrap"
                  >
                    View Cart →
                  </Link>
                </div>
              ) : (
                <m.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddToCart}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#137947] hover:bg-[#0e5c36] text-white px-4 py-2.5 text-xs font-bold shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 motion-reduce:transform-none"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  <span>{selectedPortionOption ? `Add ${selectedPortionOption.label} to Cart` : "Add to Cart"}</span>
                </m.button>
              )}
            </div>

            {/* Responsive Trust Strip (clean single-col on narrow mobile, 3-col on sm+) */}
            <div className="rounded-xl border border-slate-200/70 bg-[#fbfdfb] p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-700">
              {[
                { title: "Fresh Ingredients", sub: "100% natural produce" },
                { title: "Express Dispatch", sub: prepTimeText },
                { title: "Hygienic & Sealed", sub: "Tamper-evident box" },
              ].map((b, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 shrink-0 text-[11px] font-bold">
                    ✓
                  </div>
                  <div className="leading-tight min-w-0">
                    <div className="text-[11px] font-bold text-slate-900">{b.title}</div>
                    <div className="text-[10px] text-slate-500">{b.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </m.div>
        </div>

        {/* Always-Mounted Details Tabs Bar */}
        <m.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12, ease: FN_EASE }}
          className="pt-3 pb-6 border-b border-slate-100 mb-7"
        >
          <div className="flex items-center gap-6 sm:gap-8 border-b border-slate-200/80 mb-5 overflow-x-auto scrollbar-none">
            {[
              { id: "description", label: "Description" },
              { id: "ingredients", label: "Ingredients" },
              { id: "reviews", label: `Reviews (${writtenReviewCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-t-sm text-sm font-semibold transition-colors pb-3 pt-1 relative cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  activeTab === tab.id ? "text-emerald-800" : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <m.span
                    layoutId="dish-detail-tab-indicator"
                    transition={FN_SPRING}
                    className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] bg-emerald-600 rounded-full"
                  />
                )}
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
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                  {/* Highlights Card */}
                  <div className="h-full rounded-xl border border-slate-200/80 bg-[#fbfcfc] p-4 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm hover:border-emerald-300/80 transition-all duration-300">
                    <h3 className="text-sm font-black text-slate-900 mb-2.5">Dish Highlights</h3>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {highlightItems.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-600 font-bold mt-0.5" aria-hidden="true">
                            ✓
                          </span>
                          <span className="leading-relaxed">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Kitchen Specs & Nutrition Card */}
                  <div className="h-full rounded-xl border border-slate-200/80 bg-[#fbfcfc] p-4 shadow-2xs hover:-translate-y-0.5 hover:shadow-sm hover:border-emerald-300/80 transition-all duration-300">
                    <h3 className="text-sm font-black text-slate-900 mb-2">
                      {nutritionRows.length > 0 ? "Nutrition & Kitchen Details" : "Kitchen Details"}
                    </h3>
                    <div className="text-xs divide-y divide-slate-100">
                      {nutritionRows.map(({ label, value, unit }) => (
                        <div key={label} className="flex items-center justify-between py-2">
                          <span className="text-slate-600">{label}</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {value} {unit}
                          </span>
                        </div>
                      ))}
                      {dishSpecsRows.map(({ label, val }) => (
                        <div key={label} className="flex items-center justify-between py-2">
                          <span className="text-slate-600">{label}</span>
                          <span className="font-bold text-slate-900">{val}</span>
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
                className="rounded-xl border border-slate-200/75 bg-slate-50/70 p-4 text-xs text-slate-600"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Fresh Ingredients</h3>
                    <p className="mt-0.5 text-[11px] text-slate-500">Key components used in this preparation</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                    {ingredientsList.length} items
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ingredientsList.map((ing, i) => (
                    <m.span
                      key={i}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: i * 0.03, ease: FN_EASE }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-white px-3 py-1 font-medium text-slate-700 shadow-2xs hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all duration-200"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                      {ing}
                    </m.span>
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
                className="rounded-xl border border-slate-200/75 bg-slate-50/70 p-4 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900">{displayRating} / 5 Rating</span>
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
                  onClick={scrollToReviews}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-bold transition shadow-xs cursor-pointer self-start sm:self-auto"
                >
                  <span>{eligibility.eligible ? "Write a Review" : "View Customer Reviews"}</span>
                  <span aria-hidden="true">↓</span>
                </button>
              </m.div>
            )}
          </AnimatePresence>
        </m.section>

        {/* Customer Reviews Section */}
        <RevealSection y={18} duration={0.45} id="customer-reviews" className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">Customer Reviews</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-amber-500 text-sm" aria-hidden="true">
                  {"★".repeat(Math.round(Number(displayRating) || 5))}
                </span>
                <span className="text-xs font-bold text-slate-800">{displayRating} out of 5</span>
                <span className="text-xs text-slate-400">
                  ({ratingCountLabel}
                  {writtenReviewCount === 0 && historicalRatingCount > 0 ? " • 0 written reviews yet" : ""})
                </span>
              </div>
            </div>
            {eligibility.eligible ? (
              <button
                type="button"
                onClick={() => {
                  setShowReviewForm(!showReviewForm);
                  setReviewError("");
                  setReviewSuccess("");
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-xs cursor-pointer self-start sm:self-auto active:scale-95"
              >
                <span>{showReviewForm ? "Close Form" : "Rate & Review (Verified Buyer)"}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-semibold">
                  Review unlocked on Delivery
                </span>
              </div>
            )}
          </div>

          {!eligibility.eligible && !eligibility.checking && eligibilityCards[eligibility.reason] && (
            <div className="mb-5 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50 to-emerald-50/30 p-4 sm:p-5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-900">{eligibilityCards[eligibility.reason].title}</p>
                <p className="text-slate-500 text-[11px] mt-0.5">{eligibilityCards[eligibility.reason].desc}</p>
              </div>
              {eligibilityCards[eligibility.reason].action}
            </div>
          )}

          {showReviewForm && eligibility.eligible && (
            <form onSubmit={handleSubmitReview} className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 sm:p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Write your review for {product.name}</h3>
              {reviewSuccess && (
                <div className="rounded-xl bg-emerald-100 border border-emerald-300 px-3.5 py-2 text-xs font-semibold text-emerald-800">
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
                <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-white px-3.5 py-2.5 shadow-2xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white uppercase shrink-0">
                    {(displayName || "U").charAt(0)}
                  </div>
                  <div className="leading-tight">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{displayName}</span>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9px] font-semibold text-emerald-800">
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
                  placeholder="Tell us what you loved about the flavor, portion size, and presentation..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {reviews.length > 0 ? (
            <div className="space-y-3">
              {reviews.map((rev, idx) => (
                <div key={rev._id || idx} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/75 bg-[#fbfcfc] p-4 shadow-2xs hover:border-emerald-200 transition-colors">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white uppercase">
                        {(rev.userName || "U").charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-900 leading-none">{rev.userName}</h4>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 border border-emerald-100">
                            Verified Customer
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">{formatTimeAgo(rev.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-amber-500 text-xs tracking-wider">
                      {"★".repeat(rev.rating || 5)}
                      {"☆".repeat(5 - (rev.rating || 5))}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                  </div>
                  <div className="h-14 w-14 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                    <img src={mainDishImg} alt="" className="h-full w-full object-cover" />
                  </div>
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
                  className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  Write the First Review
                </button>
              )}
            </div>
          )}
        </RevealSection>

        {/* Contextual Bottom Discovery Banner (Tight spacing before Footer) */}
        <RevealSection
          y={16}
          duration={0.45}
          className="rounded-2xl bg-[#ebf7eb] border border-emerald-200/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-300 transition-colors"
        >
          <div>
            <h4 className="text-sm font-black text-slate-900">
              {isHealthyCategory
                ? "Craving more healthy choices?"
                : product.category
                ? `Explore more ${product.category} & signature dishes`
                : "Craving more signature flavors?"}
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              {isHealthyCategory
                ? "Discover fresh, balanced bowls and nutritious meals prepared to order in our kitchen."
                : "Browse 128 freshly prepared dishes across 11 categories, hot from the FoodNinja kitchen."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {product.category && (
              <Link
                to={categoryMenuLink}
                className="group inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/80 bg-white px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs hover:bg-emerald-50 hover:border-emerald-700 active:scale-[0.98] transition-all"
              >
                <span>More {product.category}</span>
                <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            )}
            <Link
              to="/menu"
              className="group inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white shadow-xs active:scale-[0.98] transition-all"
            >
              <span>Browse Full Menu</span>
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};

export default DishPage;
