const express = require('express');
const router = express.Router();
const User = require('../models/User');
const verifyFirebaseToken = require('../middleware/auth');

// Register or login user (after Firebase authentication)
router.post('/register', verifyFirebaseToken, async (req, res) => {
  console.log('\n👤 ===== USER REGISTER/LOGIN REQUEST =====');
  console.log('📝 Request body:', JSON.stringify(req.body, null, 2));
  console.log('🔐 Firebase UID:', req.user?.uid);
  console.log('📧 Firebase email:', req.user?.email);
  
  try {
    const { email, username, displayName, profilePicture } = req.body;
    const firebaseUid = req.user.uid;

    // Validate required fields
    if (!email || !username || !displayName) {
      console.log('❌ Validation failed: Missing required fields');
      return res.status(400).json({ 
        error: 'Missing required fields',
        details: {
          email: !email ? 'Email is required' : null,
          username: !username ? 'Username is required' : null,
          displayName: !displayName ? 'Display name is required' : null
        }
      });
    }

    console.log('🔍 Checking if user exists with Firebase UID:', firebaseUid);
    // Check if user already exists
    let user = await User.findOne({ firebaseUid });

    if (user) {
      console.log('✅ User already exists in database');
      console.log('  - User ID:', user._id);
      console.log('  - Username:', user.username);
      console.log('  - Email:', user.email);
      console.log('===== END REGISTER/LOGIN (EXISTING USER) =====\n');
      return res.status(200).json({ message: 'User already exists', user });
    }

    console.log('🔍 Checking if username is available:', username.toLowerCase());
    // Check if username is taken
    const existingUsername = await User.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      console.log('❌ Username already taken:', username.toLowerCase());
      return res.status(400).json({ error: 'Username already taken' });
    }

    console.log('📦 Creating new user...');
    // Create new user
    user = new User({
      firebaseUid,
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      displayName,
      profilePicture: profilePicture || 'https://via.placeholder.com/150'
    });

    console.log('💾 Saving user to database...');
    await user.save();
    
    console.log('✅ User created successfully!');
    console.log('  - User ID:', user._id);
    console.log('  - Firebase UID:', user.firebaseUid);
    console.log('  - Username:', user.username);
    console.log('  - Email:', user.email);
    console.log('===== END REGISTER/LOGIN (NEW USER) =====\n');

    res.status(201).json({
      message: 'User registered successfully',
      user
    });
  } catch (error) {
    console.error('\n❌ ===== REGISTRATION ERROR =====');
    console.error('Error type:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('===== END ERROR =====\n');
    
    res.status(500).json({ 
      error: 'Registration failed',
      details: error.message,
      type: error.name
    });
  }
});

// Get current user
router.get('/me', verifyFirebaseToken, async (req, res) => {
  console.log('\n🔍 ===== GET CURRENT USER REQUEST =====');
  console.log('🔐 Firebase UID:', req.user?.uid);
  
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid })
      .select('-__v')
      .populate('subscribedTo', 'username displayName profilePicture');

    if (!user) {
      console.log('❌ User not found in database');
      console.log('  - Searched for firebaseUid:', req.user.uid);
      console.log('===== END GET USER (NOT FOUND) =====\n');
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('✅ User found:', {
      _id: user._id,
      username: user.username,
      email: user.email
    });
    console.log('===== END GET USER =====\n');
    
    res.json({ user });
  } catch (error) {
    console.error('\n❌ ===== GET USER ERROR =====');
    console.error('Error:', error.message);
    console.error('===== END ERROR =====\n');
    res.status(500).json({ error: error.message });
  }
});

// Verify token endpoint
router.get('/verify', verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    res.json({ valid: true, user });
  } catch (error) {
    res.status(401).json({ valid: false, error: error.message });
  }
});

module.exports = router;
