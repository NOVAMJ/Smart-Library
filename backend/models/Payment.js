const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// Define the Payment Model
const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Paid'),
    defaultValue: 'Pending',
  }
}, {
  tableName: 'payments',
  timestamps: true,
});

module.exports = Payment;
