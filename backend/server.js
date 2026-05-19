require('dotenv').config(); // Load environment variables
const express = require('express'); // Web framework (like Flask)
const cors = require('cors'); // Allows frontend to talk to backend
const { connectDB, sequelize } = require('./config/db');

// Initialize the Express app (Equivalent to app = Flask(__name__))
const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

// Connect to MySQL Database
connectDB();

// Import models so they are registered before syncing
require('./models');

const { Book } = require('./models');
const booksData = require('./data/books.json');

// Sync models with database (creates tables if they don't exist)
sequelize.sync({ alter: true }).then(async () => {
    console.log("Database models synchronized.");
    
    // Seed Books Data if table is empty
    const count = await Book.count();
    if (count === 0) {
        await Book.bulkCreate(booksData);
        console.log("✅ 20 Books seeded into the database.");
    }
});

// Import Routes
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const borrowRoutes = require('./routes/borrow');
const paymentRoutes = require('./routes/payments');
const dashboardRoutes = require('./routes/dashboard');

// Register Routes (Like app.register_blueprint in Flask)
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/borrows', borrowRoutes);
app.use('/payments', paymentRoutes);
app.use('/dashboard', dashboardRoutes);

// A basic route to test the server
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the Smart Library API' });
});

// Start the server (Equivalent to app.run() in Flask)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
