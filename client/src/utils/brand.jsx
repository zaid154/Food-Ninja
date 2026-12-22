export const normalizeBrandName = (raw) => {
  const val = String(raw || "").trim();
  return !val || /^food\s*ninja$/i.test(val) ? "FoodNinja" : val;
};

export const BrandWordmark = ({ name, accentClass = "text-emerald-600" }) => {
  const brand = normalizeBrandName(name);
  if (brand === "FoodNinja") {
    return <>Food<span className={accentClass}>Ninja</span></>;
  }
  const parts = brand.split(/\s+/);
  if (parts.length > 1) {
    return <>{parts[0]} <span className={accentClass}>{parts.slice(1).join(" ")}</span></>;
  }
  return brand;
};
