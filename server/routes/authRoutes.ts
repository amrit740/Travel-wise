import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db/database';
import { generateToken, requireAuth, AuthenticatedRequest } from '../middleware/authMiddleware';

const router = Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = db.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const password_hash = bcrypt.hashSync(password, 8);
    const userId = `usr-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

    const isAdminEmail = ['anjalireal24@gmail.com', 'admin@travelwise.ai', 'admin@aitripplanner.com', 'amritis2415@gmail.com'].includes(email.toLowerCase());
    const role = isAdminEmail ? 'admin' : 'user';

    const user = db.createUser({
      id: userId,
      name,
      email,
      profile_image: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80`,
      role,
      password_hash,
      created_at: new Date().toISOString(),
    });

    // Initialize default preferences
    const preferences = db.setUserPreferences(userId, {});

    db.recordEvent('user_signup', userId, { email });

    const token = generateToken({ id: user.id, email: user.email, name: user.name, role: user.role });

    return res.status(201).json({
      user,
      preferences,
      token,
      message: 'Account created successfully!',
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Registration failed.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const userRecord = db.findUserByEmail(email);
    if (!userRecord) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValid = bcrypt.compareSync(password, userRecord.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { password_hash, ...safeUser } = userRecord;
    const preferences = db.getUserPreferences(safeUser.id);
    const token = generateToken({ id: safeUser.id, email: safeUser.email, name: safeUser.name, role: safeUser.role });

    db.recordEvent('user_login', safeUser.id);

    return res.json({
      user: safeUser,
      preferences,
      token,
      message: 'Welcome back!',
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

// Demo 1-Click Login (Demo user or Admin)
router.post('/demo-login', async (req, res) => {
  try {
    const { role = 'user' } = req.body;
    const email = role === 'admin' ? 'admin@aitripplanner.com' : 'anjalireal24@gmail.com';

    const userRecord = db.findUserByEmail(email);
    if (!userRecord) {
      return res.status(404).json({ error: 'Demo account not initialized.' });
    }

    const { password_hash, ...safeUser } = userRecord;
    const preferences = db.getUserPreferences(safeUser.id);
    const token = generateToken({ id: safeUser.id, email: safeUser.email, name: safeUser.name, role: safeUser.role });

    return res.json({
      user: safeUser,
      preferences,
      token,
      message: `Signed in as demo ${role}`,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Demo login failed.' });
  }
});

// Get Current User (Me)
router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const user = db.findUserById(req.user.id);
  const preferences = db.getUserPreferences(req.user.id);
  return res.json({ user, preferences });
});

// Update Profile
router.put('/update-profile', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const { name, profile_image } = req.body;
  const updated = db.updateUser(req.user.id, {
    ...(name ? { name } : {}),
    ...(profile_image ? { profile_image } : {}),
  });
  return res.json({ user: updated, message: 'Profile updated successfully!' });
});

// Update Preferences
router.put('/update-preferences', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const preferences = db.setUserPreferences(req.user.id, req.body);
  return res.json({ preferences, message: 'Travel preferences saved!' });
});

// Logout
router.post('/logout', (req, res) => {
  return res.json({ message: 'Logged out successfully.' });
});

export default router;
