// Predefined category SUGGESTIONS only. These are NOT enforced anywhere:
// users may save any non-empty category (max 50 chars).
const RAW_SUGGESTIONS = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Education",
  "Rent",
  "Travel",
  "Petrol",
  "Personal Care",
  "Groceries",
  "Other",
];

// Remove duplicates ignoring case (keeps the first spelling)
export const uniqueIgnoreCase = (list) => {
  const seen = new Set();
  return list.filter((item) => {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const CATEGORY_SUGGESTIONS = uniqueIgnoreCase(RAW_SUGGESTIONS);
export const DEFAULT_CATEGORY = "Other";