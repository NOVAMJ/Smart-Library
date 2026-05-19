const express = require('express');
const { Borrow, Payment, User } = require('../models');
const verifyToken = require('../middleware/auth');

const router = express.Router();

// 1. GET DASHBOARD SUMMARY: GET /dashboard/summary
router.get('/summary', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get current balance
    const user = await User.findByPk(userId);
    
    // Count active borrows
    const activeBorrowsCount = await Borrow.count({ where: { userId, status: 'Active' } });
    
    // Count past (returned) borrows
    const historyCount = await Borrow.count({ where: { userId, status: 'Returned' } });

    // Sum of all paid payments
    const paidPayments = await Payment.sum('amount', { where: { userId, status: 'Paid' } });

    res.json({
      balance: user.balance,
      activeBorrowsCount,
      historyCount,
      totalAmountPaid: paidPayments || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;
