/**
 * Normalizes default "Food Ninja" naming variants to "FoodNinja" while preserving custom store names.
 */
export const normalizeBrandName = (rawName) => {
  const trimmed = String(rawName || "").trim();
  if (!trimmed || /^food\s*ninja$/i.test(trimmed)) {
    return "FoodNinja";
  }
  return trimmed;
};

/**
 * Renders a shared two-tone brand wordmark for navbar and footer components.
 */
export const BrandWordmark = ({ name, accentClass = "text-emerald-600" }) => {
  const normalized = normalizeBrandName(name);
  if (normalized === "FoodNinja") {
    return (
      <>
        Food<span className={accentClass}>Ninja</span>
      </>
    );
  }
  const parts = normalized.split(/\s+/);
  if (parts.length > 1) {
    return (
      <>
        {parts[0]} <span className={accentClass}>{parts.slice(1).join(" ")}</span>
      </>
    );
  }
  return normalized;
};
