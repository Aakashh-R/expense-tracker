
import { GoogleGenAI } from "@google/genai";

console.log("Gemini API call started...");
console.log("Selected model:", process.env.GEMINI_MODEL);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});


// Feature 1: Smart Add Expense
export const smartAddExpense = async (text) => {

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  const prompt = `
    You are an expense data extraction assistant.

    Today's date is ${today}.

    Extract expense details from the user's sentence.

    Currency rules:
    - The application uses Indian Rupees (INR).
    - Treat all expense amounts as INR.
    - Extract the amount as a numeric value without converting it.
    - Never convert INR into USD or another currency.
    - Do not interpret the amount as paise.

    Rules:
    1. Extract the amount as a number.
    2. Identify the most suitable category.
    3. Extract the merchant name if available.
    4. Convert relative dates like yesterday and today
       into YYYY-MM-DD format.
    5. If the date is not mentioned, use today's date.
    6. Do not invent missing information.
    7. Return only data matching the requested JSON schema.

    Categories:
    Food, Transport, Shopping, Bills, Entertainment,
    Healthcare, Education, Travel, Other.

    User sentence: ${text}
  `;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        properties: {
          amount: { type: "number" },
          category: { type: "string" },
          merchant: { type: "string" },
          date: { type: "string" },
          description: { type: "string" }
        },
        required: [
          "amount",
          "category",
          "merchant",
          "date",
          "description"
        ]
      }
    }
  });

  console.log("Gemini API call completed");

  return JSON.parse(response.text);
};


// Feature 2: AI Spending Insights
export const generateSpendingInsights = async (spendingData) => {

  const prompt = `
    You are a personal finance assistant for an Indian user.

    Currency rules:
    - All expense amounts are stored in Indian Rupees (INR).
    - Always display monetary amounts using the ₹ symbol.
    - Never convert INR into another currency.
    - Never invent or change any amount.

    Analyse the following monthly expense data and generate
    useful spending insights.

    Expense data:
    ${JSON.stringify(spendingData, null, 2)}

    Instructions:
    1. Summarize the user's current month spending.
    2. Compare current month spending with previous month.
    3. Identify the highest spending category.
    4. Identify important spending patterns supported by data.
    5. Give 2 or 3 practical recommendations.
    6. If there is no previous month data, mention that
       comparison is unavailable.
    7. If there are no current month expenses, clearly
       mention that no expenses have been recorded.
    8. Do not invent amounts, percentages or transactions.
    9. Use only the provided data.
    10. Keep the language simple and easy to understand.
  `;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          spendingComparison: { type: "string" },
          highestSpendingCategory: { type: "string" },
          observations: {
            type: "array",
            items: { type: "string" }
          },
          recommendations: {
            type: "array",
            items: { type: "string" }
          }
        },
        required: [
          "summary",
          "spendingComparison",
          "highestSpendingCategory",
          "observations",
          "recommendations"
        ]
      }
    }
  });

  return JSON.parse(response.text);
};


// Feature 3: Understand Expense Question
export const understandExpenseQuestion = async (question) => {

  const prompt = `
    You are an assistant that understands questions about personal expenses.

    Analyse the user's question and identify what information they need.

    User question: "${question}"

    Supported intents:
    1. total_spending - User wants total spending.
    2. category_spending - User wants spending for a particular category.
    3. merchant_spending - User wants spending for a particular merchant.
    4. top_merchants - User wants to know which merchants have the highest spending.
    5. expense_count - User wants the number of transactions.
    6. expense_list - User wants to see matching expense records.

    Supported periods:
    1. today
    2. this_week
    3. this_month
    4. previous_month
    5. this_year
    6. all_time

    Rules:
    - Identify the most suitable intent.
    - Extract category if mentioned.
    - Extract merchant if mentioned.
    - Identify the requested time period.
    - If no time period is mentioned, use all_time.
    - Do not invent category or merchant values.
    - If the question is unrelated to expenses, use unsupported as the intent.
    - Return only structured JSON.
  `;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        properties: {
          intent: {
            type: "string",
            enum: [
              "total_spending",
              "category_spending",
              "merchant_spending",
              "top_merchants",
              "expense_count",
              "expense_list",
              "unsupported"
            ]
          },
          category: {
            type: ["string", "null"]
          },
          merchant: {
            type: ["string", "null"]
          },
          period: {
            type: "string",
            enum: [
              "today",
              "this_week",
              "this_month",
              "previous_month",
              "this_year",
              "all_time"
            ]
          }
        },
        required: [
          "intent",
          "category",
          "merchant",
          "period"
        ]
      }
    }
  });

  return JSON.parse(response.text);
};


// Feature 4: Generate AI Expense Answer
export const generateExpenseAnswer = async (
  question,
  filters,
  result
) => {

  const prompt = `
    You are an intelligent personal finance assistant.

    Currency rules:
    - All expense amounts are stored in Indian Rupees (INR).
    - Always display monetary amounts using the ₹ symbol.
    - Treat the provided numeric amounts as rupees, not paise.
    - For example, 1500 means ₹1,500, NOT ₹15 or $1,500.
    - Never convert INR into another currency.
    - Never change or recalculate amounts provided by the backend.

    User question:
    ${question}

    Identified filters:
    ${JSON.stringify(filters)}

    Actual expense data calculated by the backend:
    ${JSON.stringify(result)}

    Instructions:
    1. Answer the user's question directly using the provided data.
    2. Use only the actual backend data.
    3. Never invent amounts, transactions, merchants or spending patterns.
    4. Provide one meaningful observation based on the data.
    5. Provide one practical and personalized suggestion.
    6. Do not call spending low, high, excessive or unusual
       unless the provided data supports that conclusion.
    7. Do not claim a spending trend from only one or two
       transactions.
    8. If the data is insufficient to identify a spending trend,
       clearly mention that.
    9. If no matching expenses are found, mention that clearly.
    10. Keep the response simple, friendly and conversational.
    11. Avoid repeating the same information in all three fields.
    12. Do not give unrelated financial advice.

    Return the response in the requested JSON format.
  `;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        properties: {
          answer: { type: "string" },
          observation: { type: "string" },
          suggestion: { type: "string" }
        },
        required: [
          "answer",
          "observation",
          "suggestion"
        ]
      }
    }
  });

  return JSON.parse(response.text);
};
