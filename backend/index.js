const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { Resend } = require('resend');

// 1. Load Environment Variables
dotenv.config();

const app = express();
const resend = new Resend(process.env.RESEND_API_KEY);

// 2. Middleware
app.use(cors());
app.use(express.json());

// 3. MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

// 4. User Schema & Model
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, required: true },
  password: { type: String, required: true }, // Note: In production, hash this with bcrypt!
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// 5. API Routes

// Registration Route
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, role, password } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: "Email already registered" });
    }

    const newUser = new User({ name, email, role, password });
    await newUser.save();

    res.status(201).json({ success: true, message: "User registered successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Resend Email Route
app.post('/api/send-email', async (req, res) => {
  const { email, message } = req.body;
  try {
    const data = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: [email],
      subject: 'Welcome to MultiCart!',
      html: `<strong>${message}</strong>`,
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});