const express = require('express');
const { Payment, User } = require('../models');
const verifyToken = require('../middleware/auth');

const router = express.Router();

// 1. GET PAYMENT HISTORY: GET /payments/history
router.get('/history', verifyToken, async (req, res) => {
  try {
    const history = await Payment.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// 2. SIMULATE PAYING DEBT: POST /payments/pay
router.post('/pay', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all pending payments for this user
    const pendingPayments = await Payment.findAll({ where: { userId, status: 'Pending' } });
    
    if (pendingPayments.length === 0) {
      return res.status(400).json({ message: 'No pending payments found.' });
    }

    // Mark all as Paid
    for (let payment of pendingPayments) {
      payment.status = 'Paid';
      await payment.save();
    }

    // Reset user balance to 0
    const user = await User.findByPk(userId);
    user.balance = 0;
    await user.save();

    res.json({ message: 'All debts paid successfully. You can now borrow again!' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;
