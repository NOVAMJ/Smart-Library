const express = require('express');
const { Borrow, Book, User, Payment } = require('../models');
const verifyToken = require('../middleware/auth');

const router = express.Router();

// 1. VALIDATE & CALCULATE COST BEFORE BORROWING: POST /borrow/validate
router.post('/validate', verifyToken, async (req, res) => {
  try {
    const { bookId, days } = req.body;
    const userId = req.user.id; // From verifyToken middleware

    // Rule 1: No negative or 0 days
    if (days <= 0) return res.status(400).json({ message: 'Days must be greater than 0' });
    
    // Rule 2: Max days limit
    if (days > process.env.MAX_BORROW_DAYS) {
      return res.status(400).json({ message: `Maximum borrow duration is ${process.env.MAX_BORROW_DAYS} days` });
    }

    // Rule 3: Check if student already has an active borrow
    const activeBorrow = await Borrow.findOne({ where: { userId, status: 'Active' } });
    if (activeBorrow) {
      return res.status(400).json({ message: 'You can only borrow 1 book at a time. Please return your current book first.' });
    }

    // Rule 4: Check if student has pending debt (User balance > 0)
    const user = await User.findByPk(userId);
    if (user.balance > 0) {
      return res.status(400).json({ message: 'You have pending dues. Please clear your debt before borrowing.' });
    }

    // Check if book exists
    const book = await Book.findByPk(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // Calculate cost
    const totalCost = book.pricePerDay * days;

    res.json({ message: 'Validation successful', totalCost });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// 2. BORROW A BOOK: POST /borrow
router.post('/', verifyToken, async (req, res) => {
  try {
    const { bookId, days } = req.body;
    const userId = req.user.id;

    // (Assume validation was done by frontend, but we should do basic checks again)
    const book = await Book.findByPk(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // Calculate Dates
    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(borrowDate.getDate() + days); // Add days to current date

    const totalCost = book.pricePerDay * days;

    // Create the Borrow Record
    const newBorrow = await Borrow.create({
      borrowDate,
      dueDate,
      totalCost,
      status: 'Active',
      userId,
      bookId
    });

    res.status(201).json({ message: 'Book borrowed successfully', borrow: newBorrow });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// 3. GET ACTIVE BORROW: GET /borrows/active
router.get('/active', verifyToken, async (req, res) => {
  try {
    const activeBorrow = await Borrow.findOne({
      where: { userId: req.user.id, status: 'Active' },
      include: [{ model: Book, as: 'book' }] // Join with Book table to get Title
    });

    if (!activeBorrow) {
      return res.json(null); // No active borrow
    }
    res.json(activeBorrow);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// 4. SUBMIT (RETURN) A BOOK: POST /borrows/:borrowId/submit
router.post('/:borrowId/submit', verifyToken, async (req, res) => {
  try {
    const { returnDateStr } = req.body; // Mocked return date from frontend (YYYY-MM-DD)
    const borrow = await Borrow.findOne({ 
      where: { id: req.params.borrowId, userId: req.user.id, status: 'Active' } 
    });

    if (!borrow) return res.status(404).json({ message: 'Active borrow record not found' });

    const returnDate = new Date(returnDateStr);
    const dueDate = new Date(borrow.dueDate);
    
    // Calculate Overdue
    let overdueDays = 0;
    if (returnDate > dueDate) {
      // Calculate difference in days
      const diffTime = Math.abs(returnDate - dueDate);
      overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    }

    const totalOverdue = overdueDays * process.env.OVERDUE_RATE_PER_DAY;
    const finalAmount = parseFloat(borrow.totalCost) + totalOverdue;

    // Update Borrow Record
    borrow.returnDate = returnDate;
    borrow.totalOverdue = totalOverdue;
    borrow.status = 'Returned';
    await borrow.save();

    // Create a Payment record (Pending)
    await Payment.create({
      amount: finalAmount,
      status: 'Pending',
      userId: req.user.id,
      borrowId: borrow.id
    });

    // Add finalAmount to User's balance
    const user = await User.findByPk(req.user.id);
    user.balance = parseFloat(user.balance) + finalAmount;
    await user.save();

    res.json({ 
      message: 'Book returned successfully. Payment generated.', 
      finalAmount,
      overdueDays
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// 5. GET BORROW HISTORY: GET /borrows/history
router.get('/history', verifyToken, async (req, res) => {
  try {
    const history = await Borrow.findAll({
      where: { userId: req.user.id, status: 'Returned' },
      include: [{ model: Book, as: 'book' }],
      order: [['returnDate', 'DESC']]
    });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;
