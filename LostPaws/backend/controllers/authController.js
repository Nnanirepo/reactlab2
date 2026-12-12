const jwt = require('jsonwebtoken');
const User = require('../models/User');

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  profileImage: user.profileImage || '',
  preferredLocation: user.preferredLocation || { city: '', state: '' },
  notificationPreferences: user.notificationPreferences || { inApp: true },
  role: user.role || 'user',
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      phone: phone ? String(phone).trim() : '',
    });

    const token = signToken(user._id);
    res.cookie('token', token, COOKIE_OPTIONS);
    res.status(201).json({ user: formatUser(user), token });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.cookie('token', token, COOKIE_OPTIONS);
    res.json({ user: formatUser(user), token });
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ message: 'Logged out successfully.' });
};

const getMe = (req, res) => {
  res.json({ user: formatUser(req.user) });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email, phone, preferredLocation, notificationPreferences } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      user.name = trimmed;
    }
    if (email !== undefined) {
      const normalizedEmail = String(email).toLowerCase().trim();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
        return res.status(400).json({ message: 'Please provide a valid email address.' });
      }
      if (normalizedEmail !== user.email) {
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
          return res.status(409).json({ message: 'An account with this email already exists.' });
        }
        user.email = normalizedEmail;
      }
    }
    if (phone !== undefined) {
      user.phone = String(phone).trim();
    }
    if (preferredLocation !== undefined && typeof preferredLocation === 'object') {
      user.preferredLocation = {
        city: String(preferredLocation.city || '').trim(),
        state: String(preferredLocation.state || '').trim(),
      };
    }
    if (notificationPreferences !== undefined && typeof notificationPreferences === 'object') {
      user.notificationPreferences = {
        inApp: Boolean(notificationPreferences.inApp),
      };
    }

    await user.save();
    res.json({ user: formatUser(user) });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await user.comparePassword(String(currentPassword));
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.password = String(newPassword);
    await user.save();
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
};

const AUTHORIZED_ADMIN_EMAIL = 'trial12@gmail.com';

const toggleAdminMode = async (req, res, next) => {
  try {
    if (!req.user || req.user.email !== AUTHORIZED_ADMIN_EMAIL) {
      return res.status(403).json({ message: 'You are not authorized to use admin mode.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.role = user.role === 'admin' ? 'user' : 'admin';
    await user.save();
    res.json({ user: formatUser(user) });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  toggleAdminMode,
};
