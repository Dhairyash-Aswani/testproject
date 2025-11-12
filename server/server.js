const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = express();

dotenv.config();
console.log("MongoDB URI: ", process.env.DB_URL);

app.use(express.json());

mongoose.connect(process.env.DB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.log('Error connecting to MongoDB:', err));

const User = mongoose.model('User', { name: String, email: String });

app.get('/status', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running!' });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ error: 'Username and password required' });
  if (username === 'admin' && password === '1234') return res.json({ message: 'Login successful' });
  res.json({ error: 'Invalid credentials' });
});

app.get('/users', async (req, res) => {
  res.json(await User.find());
});

app.post('/users', async (req, res) => {
  res.json(await new User(req.body).save());
});

app.get('/users/:id', async (req, res) => {
  res.json(await User.findById(req.params.id) || { error: 'User not found' });
});

app.put('/users/:id', async (req, res) => {
  res.json(await User.findByIdAndUpdate(req.params.id, req.body, { new: true }) || { error: 'User not found' });
});

app.delete('/users/:id', async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  res.json(user ? { message: 'User deleted' } : { error: 'User not found' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
