
import mongoose from "mongoose";
import Expense from "../models/expense.js";

export const getMonthlySpendingData = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const now = new Date();

  // Current month boundaries (UTC, consistent with getSummary)
  const startOfMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
  );

  const startOfNextMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
  );

  // Previous month boundaries
  const startOfPreviousMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)
  );

  const [result] = await Expense.aggregate([
    {
      $match: {
        userId: userObjectId
      }
    },
    {
      $facet: {
        currentMonth: [
          {
            $match: {
              date: {
                $gte: startOfMonth,
                $lt: startOfNextMonth
              }
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          }
        ],

        previousMonth: [
          {
            $match: {
              date: {
                $gte: startOfPreviousMonth,
                $lt: startOfMonth
              }
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          }
        ],

        categoryBreakdown: [
          {
            $match: {
              date: {
                $gte: startOfMonth,
                $lt: startOfNextMonth
              }
            }
          },
          {
            $group: {
              _id: "$category",
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          },
          {
            $sort: { total: -1 }
          }
        ],

        topMerchants: [
          {
            $match: {
              date: {
                $gte: startOfMonth,
                $lt: startOfNextMonth
              },
              merchant: { $nin: ["", null] }
            }
          },
          {
            $group: {
              _id: "$merchant",
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          },
          {
            $sort: { total: -1 }
          },
          {
            $limit: 5
          }
        ]
      }
    }
  ]);

  return {
    currentMonth: result.currentMonth[0] || {
      total: 0,
      count: 0
    },

    previousMonth: result.previousMonth[0] || {
      total: 0,
      count: 0
    },

    categoryBreakdown: result.categoryBreakdown.map((item) => ({
      category: item._id,
      total: item.total,
      count: item.count
    })),

    topMerchants: result.topMerchants.map((item) => ({
      merchant: item._id,
      total: item.total,
      count: item.count
    }))
  };
};
