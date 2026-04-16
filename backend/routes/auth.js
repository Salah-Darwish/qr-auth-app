const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const requireAuth = require('../middleware/auth');
const nodemailer = require('nodemailer');

async function getTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'salahdaw686@gmail.com',
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });
}

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-default-key-for-development';
const JWT_EXPIRES_IN = '1h';

// Register User
router.post('/register', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    db.run(
      'INSERT INTO users (id, email, password) VALUES (?, ?, ?)',
      [userId, email, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: 'Database error' });
        }

        const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
        res.status(201).json({ message: 'User registered successfully', token, user: { id: userId, email } });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login User
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').exists().withMessage('Password is required')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({ message: 'Login successful', token, user: { id: user.id, email: user.email } });
  });
});

// Forgot Password
router.post('/forgot-password', [
  body('email').isEmail().withMessage('Valid email is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;

  try {
    const transporter = await getTransporter();
    
    // Generate a secure reset URL (simulated here)
    const resetToken = uuidv4();
    const resetUrl = `https://qr-auth.app/reset-password?token=${resetToken}`;
    
    const info = await transporter.sendMail({
      from: '"QR Auth Support" <support@qr-auth.app>',
      to: email,
      subject: "Password Reset Request",
      text: `You requested a password reset. Click here: ${resetUrl}`,
      html: `<p>You requested a password reset. Click here: <a href="${resetUrl}">Reset Password</a></p>`,
    });
    
    console.log("Message sent:", info.messageId);
    
    res.json({ message: `If ${email} exists, a password reset link has been sent.` });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ error: 'Failed to send password reset email' });
  }
});

// Get Current User (Protected)
router.get('/me', requireAuth, (req, res) => {
  db.get('SELECT id, email, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json({ user });
  });
});

module.exports = router;
