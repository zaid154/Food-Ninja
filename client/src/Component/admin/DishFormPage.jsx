import { useState, useEffect } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import { API_BASE_URL } from "../../utils/Constants";
import { authFetch } from "../../utils/authClient";
import { useAppDialog } from "../AppDialog";
import { FOOD_CUISINES } from "./DishesPage";

const INITIAL_FORM = {
  name: "",
  category: "",
  cuisine: "Indian",
  imageFit: "cover",
  price: "",
  originalPrice: "",
  servingInfo: "",
  hasPortions: false,
  halfPrice: "",
  quarterPrice: "",
  caloriesPerServing: "",
  proteinGrams: "",
  carbsGrams: "",
  fatGrams: "",
  deliveryTime: "25-30 mins",
  dietary: "Veg",
  isVeg: true,
  image: "",
  description: "",
  ingredients: "",
  keyFeatures: "",
};

const DIETARY_OPTIONS = [
  {
    id: "Veg",
    label: "Veg",
    isVeg: true,
    border: "border-green-600",
    dot: "bg-green-600",
    active: "bg-green-50 text-green-700 border-green-600 ring-2 ring-green-600/20",
  },
  {
    id: "Non-Veg",
    label: "Non-Veg",
    isVeg: false,
    border: "border-red-600",
    dot: "bg-red-600",
    active: "bg-red-50 text-red-700 border-red-600 ring-2 ring-red-600/20",
  },
  {
    id: "Vegan",
    label: "Vegan",
    isVeg: true,
    border: "border-emerald-600",
    dot: "bg-emerald-600",
    active: "bg-emerald-50 text-emerald-800 border-emerald-600 ring-2 ring-emerald-600/20",
  },
];

const NUM_KEYS = [
  "price",
  "originalPrice",
  "halfPrice",
  "quarterPrice",
  "caloriesPerServing",
  "proteinGrams",
  "carbsGrams",
  "fatGrams",
];

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-red-500";

const toOptionalNum = (val) => (val === "" || val == null ? null : Number(val));

const toList = (val) => {
  const items = Array.isArray(val) ? val : String(val || "").split(/[\n,]/);
  return items.map((item) => String(item).trim()).filter(Boolean);
};

const toTextList = (val) => (Array.isArray(val) ? val.join(", ") : val || "");

const toFormState = (food, defaultCategory) => {
  const dietary = food.dietary || (food.isVeg !== false ? "Veg" : "Non-Veg");
  const next = {
    ...INITIAL_FORM,
    name: food.name || "",
    category: food.category || defaultCategory || "",
    cuisine: food.cuisine || "Indian",
    imageFit: food.imageFit || "cover",
    servingInfo: food.servingInfo || "",
    hasPortions: Boolean(food.hasPortions),
    deliveryTime: food.deliveryTime || "25-30 mins",
    dietary,
    isVeg: food.isVeg !== false && dietary !== "Non-Veg",
    image: food.image || "",
    description: food.description || "",
    ingredients: toTextList(food.ingredients),
    keyFeatures: toTextList(food.keyFeatures),
  };

  for (const key of NUM_KEYS) {
    next[key] = food[key] ?? "";
  }
  return next;
};

const Field = ({ label, className = "", children }) => (
  <label className={`block ${className}`}>
    <span className="mb-1 block text-[11px] font-bold text-slate-700">{label}</span>
    {children}
  </label>
);

const AdminDishFormPage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const context = useOutletContext() || {};
  const { confirm, alert: showDialog } = useAppDialog();

  const foods = context.foods || [];
  const categories = context.categories || [];
  const onRefresh = context.fetchData;
  const showToast = context.showToast || showDialog;
  const catNames = categories.map((c) => c.name).filter(Boolean);

  const [form, setForm] = useState(INITIAL_FORM);
  const [savedForm, setSavedForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const [cuisines, setCuisines] = useState(FOOD_CUISINES);

  const isDirty = JSON.stringify(form) !== JSON.stringify(savedForm);
  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    if (!foods.length) return;
    setCuisines((prev) => Array.from(new Set([...prev, ...foods.map((f) => f.cuisine).filter(Boolean)])));
  }, [foods]);

  useEffect(() => {
    if (!isEditing) {
      const blank = { ...INITIAL_FORM, category: catNames[0] || "" };
      setForm(blank);
      setSavedForm(blank);
      setLoading(false);
      return;
    }

    const loadDish = async () => {
      let existing = foods.find((f) => String(f.id) === String(id) || String(f._id) === String(id));
      if (!existing) {
        try {
          setLoading(true);
          const res = await fetch(`${API_BASE_URL}/recipes/${id}`);
          if (res.ok) {
            const data = await res.json();
            existing = data.recipe || data.food || data;
          }
        } catch {}
      }

      if (existing) {
        const loaded = toFormState(existing, catNames[0]);
        setForm(loaded);
        setSavedForm(loaded);
      }
      setLoading(false);
    };

    loadDish();
  }, [id, isEditing]);

  const handleBack = async () => {
    if (isDirty) {
      const discard = await confirm("You have unsaved changes. Discard and return to dish list?", {
        title: "Discard changes?",
        variant: "warning",
        confirmLabel: "Discard Changes",
      });
      if (!discard) return;
    }
    navigate("/admin/foods");
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!isDirty && isEditing) return;
    if (!form.name.trim()) return setError("Please enter a dish name.");
    if (!form.category) return setError("Please select a category.");
    if (!form.price || Number(form.price) <= 0) return setError("Please enter a valid price.");
    if (!form.image.trim()) return setError("Please provide an image URL for the dish.");

    const isVeg = form.dietary !== "Non-Veg";
    const ingredients = toList(form.ingredients);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      cuisine: form.cuisine || "Indian",
      imageFit: form.imageFit || "cover",
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : 0,
      servingInfo: String(form.servingInfo || "").trim(),
      hasPortions: Boolean(form.hasPortions),
      halfPrice: form.hasPortions && form.halfPrice ? Number(form.halfPrice) : 0,
      quarterPrice: form.hasPortions && form.quarterPrice ? Number(form.quarterPrice) : 0,
      caloriesPerServing: toOptionalNum(form.caloriesPerServing),
      proteinGrams: toOptionalNum(form.proteinGrams),
      carbsGrams: toOptionalNum(form.carbsGrams),
      fatGrams: toOptionalNum(form.fatGrams),
      deliveryTime: form.deliveryTime || "25-30 mins",
      isVeg,
      dietary: form.dietary || (isVeg ? "Veg" : "Non-Veg"),
      image: form.image.trim(),
      description: form.description.trim() || `Authentic ${form.name} prepared fresh with aromatic ingredients.`,
      ingredients: ingredients.length ? ingredients : ["Fresh Ingredients", "Spices", "Chef Special Blend"],
      keyFeatures: toList(form.keyFeatures),
      rating: 4.8,
    };

    try {
      setSaving(true);
      setError("");
      const url = isEditing ? `${API_BASE_URL}/recipes/${id}` : `${API_BASE_URL}/recipes`;
      const res = await authFetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast(`${payload.name} ${isEditing ? "saved" : "added"} successfully!`);
        onRefresh?.();
        navigate("/admin/foods");
        return;
      }

      const data = await res.json().catch(() => ({}));
      setError(data.message || "Dish could not be saved. Please try again.");
    } catch {
      setError("Could not connect to the server. Please check your connection.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
          <p className="text-xs font-bold text-slate-600">Loading dish details...</p>
        </div>
      </div>
    );
  }

  const fit = form.imageFit || "cover";
  const badgeBorder = form.dietary === "Non-Veg" ? "border-red-600" : "border-green-600";
  const badgeDot = form.dietary === "Non-Veg" ? "bg-red-600" : "bg-green-600";

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            title="Return to food dishes inventory"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                {isEditing ? `Edit: ${form.name || "Dish"}` : "Add New Food Dish"}
              </h1>
              {isEditing && (
                <span className="shrink-0 whitespace-nowrap rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                  ID: {id}
                </span>
              )}
              <span
                className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                  isDirty
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {isDirty ? "Unsaved changes" : isEditing ? "All changes saved" : "New entry"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditing
                ? "Update pricing, description, portions, image and dietary details"
                : "Create a new authentic recipe entry for your live customer menu"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 w-full sm:w-auto sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleBack}
            disabled={saving}
            className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-center text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || (!isDirty && isEditing)}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-700 px-5 py-2 text-xs font-bold text-white transition hover:bg-red-800 disabled:opacity-50 whitespace-nowrap"
          >
            {saving ? "Saving..." : isEditing ? "Save Changes" : "Publish Dish"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          <p className="font-bold">Cannot Save Dish</p>
          <p className="mt-0.5 text-[11px] text-rose-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 text-xs lg:col-span-7">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">Dish Specifications & Pricing</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">Basic details displayed to customers on menu cards</p>
            </div>

            <Field label="Dish Name *">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="e.g. Hyderabadi Dum Biryani"
                className={`${INPUT_CLASS} font-semibold`}
              />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Category *">
                <select
                  required
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                  className={`${INPUT_CLASS} cursor-pointer font-semibold`}
                >
                  <option value="">Select Category</option>
                  {catNames.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Cuisine / Origin *">
                <input
                  type="text"
                  required
                  list="fn-cuisine-options"
                  value={form.cuisine}
                  onChange={(e) => setField("cuisine", e.target.value)}
                  placeholder="Select or type cuisine"
                  className={`${INPUT_CLASS} font-semibold`}
                />
                <datalist id="fn-cuisine-options">
                  {cuisines.map((c) => {
                    const val = typeof c === "string" ? c : c.label || c.value;
                    return <option key={val} value={val} />;
                  })}
                </datalist>
              </Field>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <Field label={form.hasPortions ? "Full Plate Price (₹) *" : "Price (₹) *"}>
                <input
                  type="number"
                  required
                  min="1"
                  value={form.price}
                  onChange={(e) => setField("price", e.target.value)}
                  placeholder="199"
                  className={`${INPUT_CLASS} font-bold`}
                />
              </Field>

              <Field label="Energy (kcal)">
                <input
                  type="number"
                  value={form.caloriesPerServing}
                  onChange={(e) => setField("caloriesPerServing", e.target.value)}
                  placeholder="320"
                  className={INPUT_CLASS}
                />
              </Field>

              <Field label="Delivery Time">
                <input
                  type="text"
                  value={form.deliveryTime}
                  onChange={(e) => setField("deliveryTime", e.target.value)}
                  placeholder="25-30 mins"
                  className={INPUT_CLASS}
                />
              </Field>
            </div>

            <div>
              <span className="mb-1 block text-[11px] font-bold text-slate-700">Nutrition per serving (optional)</span>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  ["proteinGrams", "Protein (g)"],
                  ["carbsGrams", "Carbs (g)"],
                  ["fatGrams", "Fat (g)"],
                ].map(([field, label]) => (
                  <input
                    key={field}
                    type="number"
                    min="0"
                    value={form[field]}
                    onChange={(e) => setField(field, e.target.value)}
                    placeholder={label}
                    className={`${INPUT_CLASS} py-1.5`}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Field label="Portion / Serving Info (Optional)">
                <input
                  type="text"
                  value={form.servingInfo}
                  onChange={(e) => setField("servingInfo", e.target.value)}
                  placeholder="e.g. Serves 1-2, 6 Pcs, 500 ml"
                  className={`${INPUT_CLASS} py-1.5`}
                />
              </Field>

              <Field label="Original MRP (₹) (Optional)">
                <input
                  type="number"
                  min="0"
                  value={form.originalPrice}
                  onChange={(e) => setField("originalPrice", e.target.value)}
                  placeholder="e.g. 300 (strike discount)"
                  className={`${INPUT_CLASS} py-1.5`}
                />
              </Field>
            </div>

            <div>
              <span className="mb-1.5 block text-[11px] font-bold text-slate-700">Dietary / Food Classification *</span>
              <div className="grid grid-cols-3 gap-2">
                {DIETARY_OPTIONS.map((opt) => {
                  const selected = form.dietary === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, dietary: opt.id, isVeg: opt.isVeg }))}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] sm:text-xs font-bold whitespace-nowrap transition ${
                        selected ? opt.active : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-xs border p-[1px] ${opt.border}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${selected ? opt.dot : "bg-slate-400"}`} />
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
              <Field label="Key Ingredients">
                <input
                  type="text"
                  value={form.ingredients}
                  onChange={(e) => setField("ingredients", e.target.value)}
                  placeholder="Basmati Rice, Saffron, Ghee"
                  className={`${INPUT_CLASS} py-1.5`}
                />
              </Field>

              <Field label="Key Features">
                <input
                  type="text"
                  value={form.keyFeatures}
                  onChange={(e) => setField("keyFeatures", e.target.value)}
                  placeholder="Slow-cooked, Authentic recipe"
                  className={`${INPUT_CLASS} py-1.5`}
                />
              </Field>
            </div>
          </div>

          <div className="space-y-4 text-xs lg:col-span-5">
            <div className="border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-slate-900">Media, Preview & Portions</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">Live visual preview and portion pricing structure</p>
            </div>

            <div>
              <span className="mb-1 block text-[11px] font-bold text-slate-700">Image URL (Direct Link) *</span>
              <div className="relative">
                <input
                  type="url"
                  required
                  value={form.image}
                  onChange={(e) => {
                    setImgFailed(false);
                    setField("image", e.target.value);
                  }}
                  placeholder="https://images.unsplash.com/photo-..."
                  className={`${INPUT_CLASS} pr-8`}
                />
                {form.image && (
                  <button
                    type="button"
                    onClick={() => {
                      setImgFailed(false);
                      setField("image", "");
                    }}
                    aria-label="Clear image URL"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-700"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="mt-2.5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-600">Live Card Preview</span>
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-[10px] font-bold">
                    {["contain", "cover"].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setField("imageFit", mode)}
                        className={`cursor-pointer rounded-md px-2 py-0.5 capitalize transition ${
                          fit === mode ? "bg-red-700 text-white" : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {form.image && !imgFailed ? (
                    <img
                      src={form.image}
                      alt={form.name || "Preview"}
                      onError={() => setImgFailed(true)}
                      className={`h-full w-full ${fit === "contain" ? "object-contain p-2" : "object-cover"}`}
                    />
                  ) : (
                    <span className="p-2 text-center text-[10px] text-slate-400">
                      {imgFailed ? "Image failed to load" : "Paste image link to preview"}
                    </span>
                  )}

                  <div className="absolute left-2 top-2 rounded-md border border-slate-100 bg-white p-1">
                    <div className={`flex h-2.5 w-2.5 items-center justify-center rounded-xs border p-[1px] ${badgeBorder}`}>
                      <div className={`h-1 w-1 rounded-full ${badgeDot}`} />
                    </div>
                  </div>

                  {form.price && (
                    <div className="absolute bottom-1.5 left-2 rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      ₹{form.price}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Field label="Description / Summary">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="Short description of the dish, main ingredients, and spice level."
                className={`${INPUT_CLASS} resize-none leading-relaxed`}
              />
            </Field>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <label className="flex cursor-pointer select-none items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form.hasPortions)}
                    onChange={(e) => setField("hasPortions", e.target.checked)}
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-red-600 focus:ring-red-500"
                  />
                  <span className="text-[11px] font-bold text-slate-800">Set Full, Half &amp; Quarter Plate Prices</span>
                </label>
                <span className="hidden sm:inline whitespace-nowrap text-[10px] font-medium text-slate-400">Separate portion prices</span>
              </div>

              {form.hasPortions && (
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Field label="Half Plate (₹) *">
                    <input
                      type="number"
                      min="1"
                      required={form.hasPortions}
                      value={form.halfPrice}
                      onChange={(e) => setField("halfPrice", e.target.value)}
                      placeholder="e.g. 130"
                      className={`${INPUT_CLASS} py-1.5 font-mono`}
                    />
                  </Field>

                  <Field label="Quarter Plate (₹) *">
                    <input
                      type="number"
                      min="1"
                      required={form.hasPortions}
                      value={form.quarterPrice}
                      onChange={(e) => setField("quarterPrice", e.target.value)}
                      placeholder="e.g. 70"
                      className={`${INPUT_CLASS} py-1.5 font-mono`}
                    />
                  </Field>
                </div>
              )}
            </div>
          </div>
        </div>

        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </div>
  );
};

export default AdminDishFormPage;
