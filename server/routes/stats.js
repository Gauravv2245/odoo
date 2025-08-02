const express = require('express');
const { Ticket } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get ticket statistics
router.get('/', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const isAgent = req.user.role === 'agent' || req.user.role === 'admin';

  try {
    let matchQuery = {};
    if (!isAgent) {
      matchQuery.user = userId;
    }

    const stats = await Ticket.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: {
            $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] }
          },
          in_progress: {
            $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
          },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          },
          closed: {
            $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
          }
        }
      }
    ]);

    const result = stats[0] || {
      total: 0,
      open: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0
    };

    res.json(result);
  } catch (error) {
    console.error('Fetch stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router; 