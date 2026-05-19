// Equivalent to Python's os.environ
require('dotenv').config();

const { Sequelize } = require('sequelize');

// Create a Sequelize instance (like SQLAlchemy's engine)
const sequelize = new Sequelize(
  process.env.DB_NAME || 'library_db', 
  process.env.DB_USER || 'root', 
  process.env.DB_PASSWORD || '', 
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false, // Set to true if you want to see SQL queries in console
  }
);

// Function to test the connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Database connected successfully.');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
