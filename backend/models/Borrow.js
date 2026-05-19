const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// Define the Borrow Model
const Borrow = sequelize.define('Borrow', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  borrowDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  dueDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  returnDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  totalCost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true, // Will be calculated on return
  },
  totalOverdue: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  status: {
    type: DataTypes.ENUM('Active', 'Returned'),
    defaultValue: 'Active',
  }
}, {
  tableName: 'borrows',
  timestamps: true,
});

module.exports = Borrow;
