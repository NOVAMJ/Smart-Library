const jwt = require('jsonwebtoken');

// Middleware to verify JWT token (Like @login_required in Python)
const verifyToken = (req, res, next) => {
  // Get token from header (Format: "Bearer <token>")
  const authHeader = req.header('Authorization');
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Access Denied: No token provided' });
  }

  const token = authHeader.split(' ')[1]; // Extract the token part

  try {
    // Verify the token using our secret key
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // Add the decoded user data (like id) to the request
    next(); // Move to the actual route handler
  } catch (error) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

module.exports = verifyToken;
