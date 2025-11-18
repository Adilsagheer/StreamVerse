const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// Get user's watch later videos
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate({
      path: 'watchLater',
      populate: {
        path: 'owner',
        select: 'username displayName profilePicture'
      }
    });

    res.json(user.watchLater || []);
  } catch (error) {
    console.error('Error fetching watch later videos:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add video to watch later
router.post('/', auth, async (req, res) => {
  try {
    const { videoId } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (!user.watchLater.includes(videoId)) {
      user.watchLater.push(videoId);
      await user.save();
    }

    res.json({ message: 'Video added to watch later' });
  } catch (error) {
    console.error('Error adding to watch later:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove video from watch later
router.delete('/:videoId', auth, async (req, res) => {
  try {
    const { videoId } = req.params;
    
    const user = await User.findById(req.user.userId);
    user.watchLater = user.watchLater.filter(id => id.toString() !== videoId);
    await user.save();

    res.json({ message: 'Video removed from watch later' });
  } catch (error) {
    console.error('Error removing from watch later:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Clear all watch later videos
router.delete('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    user.watchLater = [];
    await user.save();

    res.json({ message: 'Watch later cleared' });
  } catch (error) {
    console.error('Error clearing watch later:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
