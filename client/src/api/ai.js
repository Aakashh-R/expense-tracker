import api from "./client";

export const createSmartExpense = (text) => api.post("/ai/smart-add", { text });
export const getSpendingInsights = () => api.get("/ai/spending-insights");
export const askExpenses = (question) => api.post("/ai/ask-expenses", { question });
