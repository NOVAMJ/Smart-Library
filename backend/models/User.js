const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// Define the User (Student) Model
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false, // Equivalent to nullable=False in Python
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true, // Must be unique
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  balance: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00, // Starts at 0
  }
}, {
  tableName: 'users',
  timestamps: true, // Automatically adds createdAt and updatedAt columns
});

module.exports = User;
