const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const axios = require('axios');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user (Local)
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name, email, password: hashedPassword, role, authProvider: 'local'
    });

    res.status(201).json({
      _id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Authenticate user (Local)
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    // ১. যদি ইমেইল দিয়ে কোনো ইউজার না পাওয়া যায়
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // ২. যদি ইউজারের authProvider থাকে এবং সেটা local না হয় (Google/Github হয়)
    if (user.authProvider && user.authProvider !== 'local') {
      return res.status(401).json({ message: `Please use your ${user.authProvider} social login` });
    }

    // ৩. পাসওয়ার্ড ম্যাচিং চেক
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    res.status(200).json({
      _id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Google Login
// @route   POST /api/auth/google
const googleLogin = async (req, res) => {
  try {
    const { tokenId } = req.body;
    const ticket = await googleClient.verifyIdToken({
      idToken: tokenId,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const { name, email, sub, picture } = ticket.getPayload();
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name, email, providerId: sub, authProvider: 'google', avatar: picture, role: 'Developer'
      });
    }

    res.status(200).json({
      _id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(401).json({ message: 'Google Authentication Failed', error: error.message });
  }
};

// @desc    GitHub Login
// @route   POST /api/auth/github
const githubLogin = async (req, res) => {
  try {
    const { code } = req.body; // Code sent from frontend after GitHub redirect
    
    // Exchange code for access token
    const tokenResponse = await axios.post('https://github.com/login/oauth/access_token', {
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }, { headers: { Accept: 'application/json' } });

    const accessToken = tokenResponse.data.access_token;

    // Get user data from GitHub
    const userResponse = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    // Get user emails (GitHub sometimes keeps emails private)
    const emailResponse = await axios.get('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const primaryEmailObj = emailResponse.data.find(e => e.primary) || emailResponse.data[0];
    const email = primaryEmailObj.email;
    const { name, login, id, avatar_url } = userResponse.data;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: name || login, email, providerId: id.toString(), authProvider: 'github', avatar: avatar_url, role: 'Developer'
      });
    }

    res.status(200).json({
      _id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(401).json({ message: 'GitHub Authentication Failed', error: error.message });
  }
};

module.exports = { registerUser, loginUser, googleLogin, githubLogin };