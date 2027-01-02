import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { API_BASE_URL, DEFAULT_DISH_IMAGE } from "../../utils/Constants";
import { authFetch } from "../../utils/authClient";
import { useAppDialog } from "../AppDialog";

export const FOOD_CUISINES = [
  "Indian", "North Indian", "South Indian", "Hyderabadi", "Mughlai",
  "Indo-Chinese", "Italian", "American", "Mexican", "Continental",
  "Pan-Asian", "Tibetan", "Middle Eastern", "Thai"
];

const DIETARY_STYLES = {
  Vegan: { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-600", label: "VEGAN" },
  Veg: { bg: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-600", label: "VEG" },
  "Non-Veg": { bg: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-600", label: "NON-VEG" },
};

const AdminDishesPage = (props) => {
  const context = useOutletContext() || {};
  const { confirm, alert: showDialog } = useAppDialog();
  const foods = props.foods || context.foods || [];
  const categories = props.categories || context.categories || [];
  const onRefresh = props.onRefresh || context.fetchData;
  const showToast = props.showToast || context.showToast || showDialog;

  const availableCategories = categories.map((c) => c.name).filter(Boolean);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStock, setSelectedStock] = useState("All");

  const filteredFoods = foods.filter((f) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || (f.name && f.name.toLowerCase().includes(q)) || (f.category && f.category.toLowerCase().includes(q)) || (f.cuisine && f.cuisine.toLowerCase().includes(q)) || String(f.id).includes(q);
    const matchesCategory = selectedCategory === "All" || (f.category && f.category.toLowerCase() === selectedCategory.toLowerCase());
    const isAvailable = f.inStock !== false;
    const matchesStock = selectedStock === "All" || (selectedStock === "In Stock" && isAvailable) || (selectedStock === "Sold Out" && !isAvailable);
    return matchesSearch && matchesCategory && matchesStock;
  });

  const toggleStock = async (food) => {
    try {
      const newStock = food.inStock === false;
      const res = await authFetch(`${API_BASE_URL}/recipes/${food.id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inStock: newStock }),
      });
      if (res.ok) {
        showToast(`${food.name} is now ${newStock ? "In Stock" : "Out of Stock"}`);
        if (onRefresh) onRefresh();
      } else {
        showDialog("Failed to update stock status.", { title: "Update failed", variant: "error" });
      }
    } catch {
      showDialog("Could not connect to the server. Please try again.", { title: "Connection error", variant: "error" });
    }
  };

  const deleteFood = async (id, dishName) => {
    if (!await confirm(`Remove "${dishName || "this dish"}" from the menu?`, {
      title: "Delete dish?",
      variant: "danger",
      confirmLabel: "Delete Dish",
    })) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/recipes/${id}`, { method: "DELETE" });
      if (res.ok) {
        if (context.setFoods) {
          context.setFoods((prev) => prev.filter((f) => f.id !== id && f._id !== id));
        }
        showToast("Dish removed from menu");
        if (onRefresh) await onRefresh();
      } else {
        showDialog("Failed to delete dish.", { title: "Could not delete dish", variant: "error" });
      }
    } catch {
      showDialog("Failed to delete dish.", { title: "Could not delete dish", variant: "error" });
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 border-b border-slate-100 pb-4">
          <div className="min-w-0">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <h2 className="text-base font-extrabold text-slate-900 truncate">Menu Inventory</h2>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                {filteredFoods.length} of {foods.length} Dishes
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Catalog across {availableCategories.length} categories. Toggle dish availability or edit details.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dish, cuisine, ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs outline-none focus:border-red-500 focus:bg-white transition"
              />
              <svg className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <Link
              to="/admin/foods/new"
              className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition shrink-0 ${
 availableCategories.length ? "bg-red-700 hover:bg-red-800 cursor-pointer" : "bg-slate-400 pointer-events-none"
 }`}
              title={availableCategories.length ? "Add a new dish to the live customer menu" : "Create a category before adding dishes"}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Add New Food Dish</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="min-w-0 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-slate-400 font-semibold mr-1 text-[11px] shrink-0">Category:</span>
            {["All", ...availableCategories].map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
 isSelected ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
 }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 sm:flex sm:flex-nowrap sm:items-center sm:shrink-0 gap-1.5 text-xs">
            <span className="hidden sm:inline text-slate-400 font-semibold mr-0.5 text-[11px] shrink-0">Stock:</span>
            {[
              { id: "All", label: "All", count: foods.length },
              { id: "In Stock", label: "In Stock", count: foods.filter((f) => f.inStock !== false).length },
              { id: "Sold Out", label: "Sold Out", count: foods.filter((f) => f.inStock === false).length },
            ].map((st) => {
              const isSelected = selectedStock === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStock(st.id)}
                  className={`flex items-center justify-center whitespace-nowrap rounded-lg px-2 sm:px-2.5 py-1.5 sm:py-1 text-[11px] font-semibold transition cursor-pointer ${
 isSelected ? "bg-slate-900 text-white font-bold" : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
 }`}
                >
                  <span>{st.label}</span>
                  <span className={`ml-1 text-[10px] ${isSelected ? "text-slate-300" : "text-slate-400"}`}>({st.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-h-[680px] overflow-y-auto pr-1">
          {filteredFoods.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400 space-y-2">
              <p className="font-semibold text-slate-600">No dishes found matching your criteria.</p>
              <p>Try clearing your search query or changing category/stock filters.</p>
            </div>
          ) : (
            <>
              <div className="space-y-2.5 md:hidden">
                {filteredFoods.map((f) => {
                  const dietKey = f.dietary === "Vegan" ? "Vegan" : (f.isVeg !== false && f.dietary !== "Non-Veg") ? "Veg" : "Non-Veg";
                  const diet = DIETARY_STYLES[dietKey] || DIETARY_STYLES.Veg;
                  const isAvailable = f.inStock !== false;
                  return (
                    <div key={f.id} className="rounded-xl border border-slate-200 bg-slate-50/40 p-3 space-y-2.5">
                      <div className="flex items-start gap-2.5">
                        <img
                          src={f.image}
                          alt={f.name}
                          className={`h-12 w-12 rounded-xl ${f.imageFit === "contain" ? "object-contain p-0.5 bg-white" : "object-cover"} border border-slate-200 shrink-0`}
                          onError={(e) => { e.target.src = DEFAULT_DISH_IMAGE; }}
                        />
                        <div className="min-w-0 flex-1">
                          <Link to={`/restaurant/${f.id}`} target="_blank" className="font-bold text-xs text-slate-900 hover:text-red-600 line-clamp-2">
                            {f.name}
                          </Link>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            #{f.id} • {f.category} • {f.cuisine || "Indian"}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-black text-slate-900 tabular-nums">₹{f.price || f.caloriesPerServing}</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                        <div className="flex items-center gap-1.5">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${diet.bg}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${diet.dot}`} />
                            <span>{diet.label}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleStock(f)}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                              isAvailable ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-rose-50 text-rose-800 border-rose-200"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-emerald-600" : "bg-rose-600"}`} />
                            <span>{isAvailable ? "In Stock" : "Sold Out"}</span>
                          </button>
                        </div>
                        <div className="ml-auto flex items-center gap-1.5">
                          <Link to={`/admin/foods/edit/${f.id}`} className="whitespace-nowrap rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                            Edit
                          </Link>
                          <button type="button" onClick={() => deleteFood(f.id, f.name)} className="whitespace-nowrap rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-700">
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[750px]">
              <thead className="sticky top-0 bg-white border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] z-10">
                <tr>
                  <th className="pb-3 pr-5 min-w-[260px]">Dish Details</th>
                  <th className="pb-3 pr-4 min-w-[130px]">Category</th>
                  <th className="pb-3 pr-4 min-w-[130px]">Cuisine</th>
                  <th className="pb-3 pr-4 min-w-[85px]">Price</th>
                  <th className="pb-3 pr-4 min-w-[100px]">Dietary</th>
                  <th className="pb-3 pr-4 min-w-[115px]">Kitchen Stock</th>
                  <th className="pb-3 text-right min-w-[120px] pr-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFoods.map((f) => {
                  const dietKey = f.dietary === "Vegan" ? "Vegan" : (f.isVeg !== false && f.dietary !== "Non-Veg") ? "Veg" : "Non-Veg";
                  const diet = DIETARY_STYLES[dietKey] || DIETARY_STYLES.Veg;
                  const isAvailable = f.inStock !== false;

                  return (
                    <tr key={f.id} className="text-slate-700 hover:bg-slate-50 transition">
                      <td className="py-3 pr-5 max-w-[280px] xl:max-w-[340px]">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={f.image}
                            alt={f.name}
                            className={`h-11 w-11 rounded-xl ${f.imageFit === "contain" ? "object-contain p-0.5 bg-white" : "object-cover"} border border-slate-200 shrink-0`}
                            onError={(e) => { e.target.src = DEFAULT_DISH_IMAGE; }}
                          />
                          <div className="min-w-0 flex-1">
                            <Link to={`/restaurant/${f.id}`} target="_blank" className="font-bold text-slate-900 hover:text-red-600 truncate block text-xs" title={f.name}>
                              {f.name}
                            </Link>
                            <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                              ID #{f.id} • {f.deliveryTime || "25-30 mins"} • {f.caloriesPerServing ? `${f.caloriesPerServing} kcal` : "Authentic"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="pr-4 font-semibold text-slate-900 whitespace-nowrap">{f.category}</td>
                      <td className="pr-4 whitespace-nowrap">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-700 text-[11px] border border-slate-200">
                          {f.cuisine || "Indian"}
                        </span>
                      </td>
                      <td className="pr-4 font-black text-slate-900 whitespace-nowrap text-sm">₹{f.price || f.caloriesPerServing}</td>
                      <td className="pr-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap border ${diet.bg}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${diet.dot}`} />
                          <span>{diet.label}</span>
                        </span>
                      </td>
                      <td className="pr-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleStock(f)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold transition cursor-pointer border ${
 isAvailable ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100" : "bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100"
 }`}
                          title="Click to toggle live kitchen stock"
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-emerald-600" : "bg-rose-600"}`} />
                          <span>{isAvailable ? "In Stock" : "Sold Out"}</span>
                        </button>
                      </td>
                      <td className="text-right space-x-1.5 whitespace-nowrap pr-2">
                        <Link to={`/admin/foods/edit/${f.id}`} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer transition inline-block">
                          Edit
                        </Link>
                        <button type="button" onClick={() => deleteFood(f.id, f.name)} className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer transition">
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDishesPage;
