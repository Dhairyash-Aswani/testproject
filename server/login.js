const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const app = express();

dotenv.config();
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.DB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.log('Error connecting to MongoDB:', err));

// User model
const User = mongoose.model('User', { name: String, email: String, password: String });

// Login route with JWT
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ error: 'Username and password required' });

  // Look up user in the database
  const user = await User.findOne({ name: username });
  if (!user) return res.json({ error: 'User not found' });

  // Compare hashed password with the one stored in DB
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.json({ error: 'Invalid credentials' });

  // Generate a JWT token
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

  res.json({ message: 'Login successful', token });
});

// Protecting a route with authentication (example)
app.get('/profile', async (req, res) => {
  const token = req.header('Authorization')?.split(' ')[1]; // Getting token from request header

  if (!token) return res.json({ error: 'Access denied. No token provided.' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return res.json({ error: 'User not found' });

    res.json({ profile: user });
  } catch (err) {
    res.json({ error: 'Invalid or expired token' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
