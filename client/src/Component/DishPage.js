import { useState, useEffect, useContext } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addCart, removeCart } from "../utils/cartSlice";
import { addWishlist, removeWishlist } from "../utils/wishlistSlice";
import { API_BASE_URL, getDishFallbackImage } from "../utils/Constants";
import { authFetch, getAuthToken, getStoredUser } from "../utils/authClient";
import UserContext from "./Usercontext";
import { FN_EASE, RevealSection, m } from "./MotionPrimitives";
import { useToast } from "./ToastContext";
import DishHero from "./dish/DishHero";
import DishTabs from "./dish/DishTabs";
import DishReviewsSection from "./dish/DishReviewsSection";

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

  const storedUser = getStoredUser() || {};
  const rawName = user?.name || storedUser.name || "Customer";
  const displayName = rawName.includes(" ") ? rawName.trim() : rawName.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
  const userEmail = (storedUser.email || user?.email || "").trim().toLowerCase();

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") window.scrollTo(0, 0);
    const requestId = String(id ?? "");
    setSelectedPortion("Full");
    setActiveTab("description");
    setShowReviewForm(false);
    setReviews([]);
    setReviewError("");
    setReviewSuccess("");
    setEligibility({ checking: true, eligible: false, reason: "not_logged_in", message: "", orderId: null });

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

  const fetchReviews = async (isCancelled = () => false) => {
    if (!product?.id) return;
    try {
      const res = await fetch(`${API_BASE_URL}/recipes/${product.id}/reviews`);
      if (res.ok && !isCancelled()) {
        const json = await res.json();
        if (!isCancelled() && json.success && Array.isArray(json.reviews)) setReviews(json.reviews);
      }
    } catch {}
  };

  const checkEligibility = async (isCancelled = () => false) => {
    if (!product?.id) return;
    try {
      if (userEmail || getAuthToken()) {
        const res = await authFetch(`${API_BASE_URL}/recipes/${product.id}/review-eligibility`);
        if (res.ok && !isCancelled()) {
          const json = await res.json();
          if (!isCancelled() && json.success) {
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
      if (!isCancelled()) {
        setEligibility({
          checking: false,
          eligible: false,
          reason: userEmail ? "not_ordered" : "not_logged_in",
          message: userEmail
            ? "Only verified customers who have ordered and received this dish can write a review."
            : "Log in with your registered email to check review eligibility.",
          orderId: null,
        });
      }
    } catch {
      if (!isCancelled()) {
        setEligibility({
          checking: false,
          eligible: false,
          reason: "error",
          message: "Only verified buyers with a delivered order can write a review.",
          orderId: null,
        });
      }
    }
  };

  useEffect(() => {
    let cancelled = false;
    const isCancelled = () => cancelled;
    fetchReviews(isCancelled);
    checkEligibility(isCancelled);
    return () => { cancelled = true; };
  }, [product?.id, userEmail]);

  if (!product) {
    if (loadingDish) {
      return (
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
    }
    return (
      <section className="flex min-h-[70vh] items-center justify-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dish unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">This dish could not be found. Please choose another item from the menu.</p>
          <Link to="/menu" className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 transition shadow-xs">
            Back to FoodNinja Menu
          </Link>
        </div>
      </section>
    );
  }

  const mainDishImg = product.image || getDishFallbackImage(800);
  const portionOptions = product.hasPortions
    ? [
        { value: "Full", label: "Full Plate", price: Number(product.price) },
        ...(Number(product.halfPrice) > 0 ? [{ value: "Half", label: "Half Plate", price: Number(product.halfPrice) }] : []),
        ...(Number(product.quarterPrice) > 0 ? [{ value: "Quarter", label: "Quarter Plate", price: Number(product.quarterPrice) }] : []),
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
  const numericRating =
    writtenReviewCount > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / writtenReviewCount
      : Number(product.rating) > 0
      ? Number(product.rating)
      : null;
  const hasNumericRating = numericRating !== null;
  const displayRating = hasNumericRating ? numericRating.toFixed(1) : "New";
  const ratingCountLabel =
    writtenReviewCount > 0
      ? `${writtenReviewCount} verified ${writtenReviewCount === 1 ? "review" : "reviews"}`
      : historicalRatingCount > 0
      ? `${historicalRatingCount} ratings`
      : "No reviews yet";

  const ingredientsList = product.ingredients
    ? (Array.isArray(product.ingredients) ? product.ingredients : String(product.ingredients).split(/[,;\n|]+|\s{2,}/))
        .map((s) => String(s || "").trim())
        .filter(Boolean)
    : ["Fresh vegetables and herbs", "House spice blend", "Cooking oil"];

  const rawFeatures = Array.isArray(product.keyFeatures)
    ? product.keyFeatures.filter(Boolean)
    : String(product.keyFeatures || "").split(/[\n,]+/).map((f) => f.trim()).filter(Boolean);

  const highlightItems =
    rawFeatures.length > 0
      ? rawFeatures
      : [
          `Freshly cooked ${product.cuisine ? `${product.cuisine} ` : ""}${product.category ? `${product.category} ` : ""}dish`,
          `Prepared in the ${isVegDish ? "Vegetarian" : "Non-Vegetarian"} section of our kitchen`,
          `Estimated prep & delivery time: ${prepTimeText}`,
          product.servingInfo
            ? product.servingInfo
            : portionOptions.length > 0
            ? `Available in ${portionOptions.map((o) => o.label).join(", ")}`
            : "Packed in sealed food-grade containers",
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
    { label: "Est. Delivery", val: prepTimeText },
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
      showToast({ variant: "info", title: "Removed from Favorites", message: product.name, image: product.image });
    } else {
      dispatch(addWishlist(product));
      showToast({ variant: "wishlist", title: "Saved to Favorites", message: product.name, image: product.image, actionLabel: "Wishlist", actionTo: "/wishlist" });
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
        setTimeout(() => { setShowReviewForm(false); setReviewSuccess(""); }, 2000);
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
    if (target && typeof target.scrollIntoView === "function") target.scrollIntoView({ behavior: "smooth" });
  };

  const isHealthyCategory = String(product.category || "").toLowerCase() === "healthy";
  const categoryMenuLink = product.category ? `/menu?category=${encodeURIComponent(product.category)}` : "/menu";

  return (
    <div className="bg-white pt-3 sm:pt-4 pb-2 sm:pb-4 text-slate-800">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <m.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: FN_EASE }}
          className="mb-3 sm:mb-4 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500"
        >
          <Link to="/" className="hover:text-emerald-700 transition-colors">Home</Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <Link to="/menu" className="hover:text-emerald-700 transition-colors">Menu</Link>
          {product.category && (
            <>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <Link to={categoryMenuLink} className="hover:text-emerald-700 transition-colors">{product.category}</Link>
            </>
          )}
          <span aria-hidden="true" className="text-slate-300">/</span>
          <span className="font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
        </m.nav>

        <DishHero
          product={product}
          mainDishImg={mainDishImg}
          isVegDish={isVegDish}
          isLiked={isLiked}
          onLike={handleLike}
          displayRating={displayRating}
          hasNumericRating={hasNumericRating}
          ratingCountLabel={ratingCountLabel}
          prepTimeText={prepTimeText}
          portionOptions={portionOptions}
          portionKey={portionKey}
          selectedPortionOption={selectedPortionOption}
          onSelectPortion={setSelectedPortion}
          price={price}
          cartQty={cartQty}
          onAddToCart={handleAddToCart}
          onRemoveFromCart={handleRemoveFromCart}
        />

        <DishTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          writtenReviewCount={writtenReviewCount}
          highlightItems={highlightItems}
          nutritionRows={nutritionRows}
          dishSpecsRows={dishSpecsRows}
          ingredientsList={ingredientsList}
          displayRating={displayRating}
          ratingCountLabel={ratingCountLabel}
          eligibilityEligible={eligibility.eligible}
          onScrollToReviews={scrollToReviews}
        />

        <DishReviewsSection
          product={product}
          mainDishImg={mainDishImg}
          displayRating={displayRating}
          hasNumericRating={hasNumericRating}
          ratingCountLabel={ratingCountLabel}
          writtenReviewCount={writtenReviewCount}
          historicalRatingCount={historicalRatingCount}
          eligibility={eligibility}
          displayName={displayName}
          price={price}
          reviews={reviews}
          showReviewForm={showReviewForm}
          setShowReviewForm={setShowReviewForm}
          reviewRating={reviewRating}
          setReviewRating={setReviewRating}
          reviewComment={reviewComment}
          setReviewComment={setReviewComment}
          submittingReview={submittingReview}
          reviewSuccess={reviewSuccess}
          setReviewSuccess={setReviewSuccess}
          reviewError={reviewError}
          setReviewError={setReviewError}
          onSubmitReview={handleSubmitReview}
          onAddToCart={handleAddToCart}
        />

        <RevealSection y={16} duration={0.45} className="rounded-2xl bg-[#ebf7eb] border border-emerald-200/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                ? "Browse balanced bowls and lighter meals cooked fresh in our kitchen."
                : "Browse 128 freshly prepared dishes across 11 categories."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {product.category && (
              <Link
                to={categoryMenuLink}
                className="group inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/80 bg-white px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs hover:bg-emerald-50 hover:border-emerald-700 active:scale-[0.98] transition-all"
              >
                <span>More {product.category}</span>
                <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
              </Link>
            )}
            <Link
              to="/menu"
              className="group inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white shadow-xs active:scale-[0.98] transition-all"
            >
              <span>Browse Full Menu</span>
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </Link>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};

export default DishPage;
