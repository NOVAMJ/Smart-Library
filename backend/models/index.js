const User = require('./User');
const Book = require('./Book');
const Borrow = require('./Borrow');
const Payment = require('./Payment');

// Define Relationships (Foreign Keys)
// Equivalent to db.relationship in SQLAlchemy

// User -> Borrows (1 to Many)
User.hasMany(Borrow, { foreignKey: 'userId', as: 'borrows' });
Borrow.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Book -> Borrows (1 to Many)
Book.hasMany(Borrow, { foreignKey: 'bookId', as: 'borrows' });
Borrow.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

// Borrow -> Payment (1 to 1) - When a book is returned, it generates a payment
Borrow.hasOne(Payment, { foreignKey: 'borrowId', as: 'payment' });
Payment.belongsTo(Borrow, { foreignKey: 'borrowId', as: 'borrow' });

// User -> Payments (1 to Many)
User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { User, Book, Borrow, Payment };
