import { CATEGORY_SUGGESTIONS, uniqueIgnoreCase } from "../constants/categories.js";

// Returns suggestions for the given user.
// NOW: predefined list only.
// AFTER JWT: also add distinct categories from THIS user's own expenses, e.g.
//   const mine = await Expense.distinct("category", { userId });
//   return uniqueIgnoreCase([...CATEGORY_SUGGESTIONS, ...mine]);
// (Never query other users' categories.)
const getSuggestionsForUser = async (/* userId */) => {
  return uniqueIgnoreCase(CATEGORY_SUGGESTIONS);
};

// GET /api/categories  (suggestions only - NOT a restriction)
export const getCategories = async (req, res, next) => {
  try {
    const data = await getSuggestionsForUser(req.user?.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};