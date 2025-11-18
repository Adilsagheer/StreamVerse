const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Video = require('../models/Video');
const verifyFirebaseToken = require('../middleware/auth');

// Get user profile by username
router.get('/profile/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-firebaseUid -__v -likedVideos -dislikedVideos -watchHistory')
      .populate('subscribedTo', 'username displayName profilePicture');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/profile', verifyFirebaseToken, async (req, res) => {
  try {
    const { displayName, bio, profilePicture, coverImage } = req.body;
    
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update fields
    if (displayName) user.displayName = displayName;
    if (bio !== undefined) user.bio = bio;
    if (profilePicture) user.profilePicture = profilePicture;
    if (coverImage !== undefined) user.coverImage = coverImage;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user's uploaded videos
router.get('/:username/videos', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const videos = await Video.find({ owner: user._id, isPublished: true })
      .sort({ createdAt: -1 })
      .populate('owner', 'username displayName profilePicture subscribersCount');

    res.json({ videos });
  } catch (error) {
    console.error('Error fetching user videos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get watch history
router.get('/history', verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid })
      .populate({
        path: 'watchHistory.video',
        populate: {
          path: 'owner',
          select: 'username displayName profilePicture'
        }
      });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Filter out null videos (deleted videos)
    const watchHistory = user.watchHistory
      .filter(item => item.video)
      .sort((a, b) => b.watchedAt - a.watchedAt);

    res.json({ watchHistory });
  } catch (error) {
    console.error('Error fetching watch history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get liked videos
router.get('/liked-videos', verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid })
      .populate({
        path: 'likedVideos',
        populate: {
          path: 'owner',
          select: 'username displayName profilePicture'
        }
      });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ videos: user.likedVideos });
  } catch (error) {
    console.error('Error fetching liked videos:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
