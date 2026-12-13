const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const axios = require('axios');
const { OAuth2Client } = require('google-auth-library');
const sendEmail = require('../utils/sendEmail');

const OTP_EXPIRY_MS = 10 * 60 * 1000;

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ||
  '820985089905-v1998gn30upld0en5jhjlklmahi16ef6.apps.googleusercontent.com';
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const normalizeEmail = (email) =>
  typeof email === 'string' ? email.trim().toLowerCase() : '';

const findUserByEmail = async (email) => {
  const trimmed = typeof email === 'string' ? email.trim() : '';
  if (!trimmed) return null;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (
    (await User.findOne({ email: trimmed.toLowerCase() })) ||
    (await User.findOne({ email: trimmed })) ||
    (await User.findOne({ email: { $regex: `^${escaped}$`, $options: 'i' } }))
  );
};

const generateOtp = () => String(crypto.randomInt(100000, 1000000));

const isValidOtp = (user, otp) => {
  const submitted = String(otp || '').trim();
  return Boolean(
    user &&
      submitted &&
      user.otp &&
      user.otp === submitted &&
      user.otpExpires &&
      user.otpExpires.getTime() > Date.now()
  );
};

const buildAuthResponse = (user, extra = {}) => ({
  _id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  profilePic: user.profilePic || '',
  ...extra,
  token: generateToken(user._id, user.role),
});

// @desc    Register a new user (Local - sends email verification OTP)
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser && existingUser.isVerified !== false) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    let user;

    if (existingUser) {
      existingUser.name = name;
      existingUser.email = normalizedEmail;
      existingUser.password = password;
      existingUser.role = role || existingUser.role;
      existingUser.authProvider = 'local';
      existingUser.isVerified = false;
      existingUser.otp = otp;
      existingUser.otpExpires = otpExpires;
      user = await existingUser.save();
    } else {
      user = await User.create({
        name,
        email: normalizedEmail,
        password,
        role,
        authProvider: 'local',
        isVerified: false,
        otp,
        otpExpires,
      });
    }

    await sendEmail({
      to: user.email,
      name: user.name,
      otp,
      purpose: 'verification',
    });

    res.status(existingUser ? 200 : 201).json({
      requiresVerification: true,
      email: user.email,
      message: 'Verification OTP sent to your email',
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error', error: error.message });
  }
};

// @desc    Verify registration OTP and issue token
// @route   POST /api/auth/verify-otp
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await findUserByEmail(email);

    if (!isValidOtp(user, otp)) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.isVerified = true;
    user.otp = '';
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json(buildAuthResponse(user));
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Resend OTP for email verification or password reset
// @route   POST /api/auth/resend-otp
const resendOtp = async (req, res) => {
  try {
    const { email, purpose = 'verification' } = req.body;
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }
    if (purpose !== 'reset' && user.isVerified !== false) {
      return res.status(400).json({ message: 'Account is already verified' });
    }

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    await user.save();

    await sendEmail({
      to: user.email,
      name: user.name,
      otp,
      purpose: purpose === 'reset' ? 'reset' : 'verification',
    });

    res.status(200).json({ message: 'A new OTP has been sent to your email' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to resend OTP', error: error.message });
  }
};

// @desc    Authenticate user (Local)
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.authProvider && user.authProvider !== 'local' && !user.email.endsWith('@bugtracker.demo')) {
      return res.status(401).json({ message: `Please use your ${user.authProvider} social login` });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    if (user.isVerified === false) {
      return res.status(403).json({
        requiresVerification: true,
        email: user.email,
        message: 'Please verify your email with the OTP sent to you.',
      });
    }

    res.status(200).json(buildAuthResponse(user));
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Send OTP for Forgot Password
// @route   POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    await user.save();

    await sendEmail({
      to: user.email,
      name: user.name,
      otp,
      purpose: 'reset',
    });

    res.status(200).json({
      message: 'Password reset OTP sent to your email',
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to send reset OTP', error: error.message });
  }
};

// @desc    Reset password with OTP
// @route   POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const user = await findUserByEmail(email);
    if (!isValidOtp(user, otp)) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.password = newPassword;
    user.otp = '';
    user.otpExpires = undefined;
    if (user.isVerified === false) {
      user.isVerified = true;
    }
    await user.save();

    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Demo Social SSO Login (Google, GitHub, Microsoft)
// @route   POST /api/auth/demo
const demoLogin = async (req, res) => {
  try {
    const { provider = 'google', role = 'Admin' } = req.body;

    const validRoles = ['Admin', 'Manager', 'Tester', 'Developer'];
    const selectedRole = validRoles.includes(role) ? role : 'Admin';

    const demoProfiles = {
      Admin: {
        name: 'Alex Rivera (Demo Admin)',
        email: 'admin@bugtracker.demo',
      },
      Manager: {
        name: 'Sarah Chen (Demo Manager)',
        email: 'manager@bugtracker.demo',
      },
      Tester: {
        name: 'Jordan Taylor (Demo Tester)',
        email: 'tester@bugtracker.demo',
      },
      Developer: {
        name: 'Liam Vance (Demo Dev)',
        email: 'developer@bugtracker.demo',
      },
    };

    const profile = demoProfiles[selectedRole];
    let user = await User.findOne({ email: profile.email });

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Demo@123456', salt);

      user = await User.create({
        name: profile.name,
        email: profile.email,
        password: hashedPassword,
        role: selectedRole,
        authProvider: provider.toLowerCase(),
        providerId: `demo_${provider.toLowerCase()}_${selectedRole.toLowerCase()}`,
      });
    }

    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePic: user.profilePic || '',
      authProvider: provider,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: 'Demo login failed', error: error.message });
  }
};

// Verify Google credential (ID token) or OAuth access token and return normalized profile
const verifyGoogleUser = async ({ credential, accessToken }) => {
  if (credential) {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture || '',
      emailVerified: Boolean(payload.email_verified),
    };
  }

  if (accessToken) {
    const tokenInfo = await googleClient.getTokenInfo(accessToken);
    if (tokenInfo.aud !== GOOGLE_CLIENT_ID) {
      throw new Error('Google token audience mismatch');
    }

    const { data: userInfo } = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return {
      googleId: userInfo.sub || tokenInfo.sub,
      email: userInfo.email || tokenInfo.email,
      name: userInfo.name || (userInfo.email ? userInfo.email.split('@')[0] : 'Google User'),
      picture: userInfo.picture || '',
      emailVerified: Boolean(userInfo.email_verified ?? tokenInfo.email_verified),
    };
  }

  throw new Error('Google token is required');
};

// @desc    Authenticate user via Google OAuth
// @route   POST /api/auth/google
const googleLogin = async (req, res) => {
  try {
    const { credential, accessToken, access_token } = req.body;
    const tokenPayload = {
      credential,
      accessToken: accessToken || access_token,
    };

    if (!tokenPayload.credential && !tokenPayload.accessToken) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    const { googleId, email, name, picture, emailVerified } = await verifyGoogleUser(tokenPayload);

    if (!email || !emailVerified) {
      return res.status(401).json({ message: 'Google email is not verified' });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        password: crypto.randomBytes(32).toString('hex'),
        authProvider: 'google',
        providerId: googleId,
        profilePic: picture,
      });
    } else {
      let modified = false;
      if (!user.providerId && googleId) {
        user.providerId = googleId;
        modified = true;
      }
      if (!user.profilePic && picture) {
        user.profilePic = picture;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    }

    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePic: user.profilePic || '',
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(401).json({ message: 'Google authentication failed', error: error.message });
  }
};

module.exports = {
  registerUser,
  verifyOtp,
  resendOtp,
  loginUser,
  forgotPassword,
  resetPassword,
  demoLogin,
  googleLogin,
};