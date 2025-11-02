// backend/controllers/dashboardController.js
import Item from '../models/Item.js';
import User from '../models/User.js';
import ReleaseLog from '../models/ReleaseLog.js';

// configurable threshold (fallback 20)
const LOW_STOCK_THRESHOLD = Number(process.env.LOW_STOCK_THRESHOLD || 20);

/**
 * GET /api/dashboard/summary
 * Protected route - expects req.user from protect middleware
 * Returns: {
 *  counts: { totalItems, totalUsers, totalDeletedItems },
 *  lowStock: [{ _id, name, quantity, addedBy }],
 *  topReleased: [{ itemId, name, totalReleased }]
 * }
 */
export const getDashboardSummary = async (req, res) => {
  try {
    // counts
    const totalItemsPromise = Item.countDocuments();
    const totalUsersPromise = User.countDocuments();
    const totalDeletedItemsPromise = Item.countDocuments({ isDeleted: true });

    // low stock items (<= threshold) — return smallest first
    const lowStockPromise = Item.find({ quantity: { $lte: LOW_STOCK_THRESHOLD } })
      .sort({ quantity: 1 })
      .limit(20)
      .populate('addedBy', 'name email');

    // top released items aggregated from ReleaseLog
    const topReleasedPromise = ReleaseLog.aggregate([
      {
        $group: {
          _id: '$item',
          totalReleased: { $sum: '$qtyReleased' },
        },
      },
      { $sort: { totalReleased: -1 } },
      { $limit: 8 },
      {
        $lookup: {
          from: 'items',
          localField: '_id',
          foreignField: '_id',
          as: 'item',
        },
      },
      { $unwind: { path: '$item', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          itemId: '$_id',
          totalReleased: 1,
          name: '$item.name',
          type: '$item.type',
        },
      },
    ]);

    const [totalItems, totalUsers, totalDeletedItems, lowStock, topReleased] =
      await Promise.all([
        totalItemsPromise,
        totalUsersPromise,
        totalDeletedItemsPromise,
        lowStockPromise,
        topReleasedPromise,
      ]);

    res.status(200).json({
      success: true,
      counts: {
        totalItems,
        totalUsers,
        totalDeletedItems,
      },
      lowStock,
      topReleased,
      threshold: LOW_STOCK_THRESHOLD,
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
