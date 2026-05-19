const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// Define the Book Model
const Book = sequelize.define('Book', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  author: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  pricePerDay: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  groupPricePerDay: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  }
}, {
  tableName: 'books',
  timestamps: false, // Books are hardcoded, we don't need createdAt/updatedAt
});

module.exports = Book;
