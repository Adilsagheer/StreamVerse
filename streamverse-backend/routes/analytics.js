const express = require('express');
const router = express.Router();
const Video = require('../models/Video');
const User = require('../models/User');
const Notification = require('../models/Notification');
const verifyFirebaseToken = require('../middleware/auth');

// Get channel analytics
router.get('/channel', verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const period = req.query.period || '30d';
    let days = 30;
    
    switch (period) {
      case '7d':
        days = 7;
        break;
      case '90d':
        days = 90;
        break;
      default:
        days = 30;
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get user's videos
    const videos = await Video.find({ owner: user._id });
    const videoIds = videos.map(v => v._id);

    // Calculate total metrics
    const totalViews = videos.reduce((sum, video) => sum + video.views, 0);
    const totalLikes = videos.reduce((sum, video) => sum + video.likesCount, 0);
    const totalVideos = videos.length;

    // Get top performing videos
    const topVideos = videos
      .sort((a, b) => b.views - a.views)
      .slice(0, 10)
      .map(video => ({
        _id: video._id,
        title: video.title,
        thumbnailUrl: video.thumbnailUrl,
        views: video.views,
        likesCount: video.likesCount,
        createdAt: video.createdAt
      }));

    // Get recent activity (simplified for now)
    const recentActivity = [
      {
        type: 'view',
        count: Math.floor(Math.random() * 100) + 50,
        date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        type: 'like',
        count: Math.floor(Math.random() * 20) + 5,
        date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        type: 'subscribe',
        count: Math.floor(Math.random() * 10) + 1,
        date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    // Generate monthly views (simplified)
    const monthlyViews = Array.from({ length: 12 }, () => 
      Math.floor(Math.random() * 1000) + 100
    );

    const analytics = {
      totalViews,
      totalSubscribers: user.subscribersCount || 0,
      totalVideos,
      totalLikes,
      monthlyViews,
      topVideos,
      recentActivity
    };

    res.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get video analytics
router.get('/video/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const video = await Video.findOne({ _id: req.params.id, owner: user._id });
    if (!video) {
      return res.status(404).json({ error: 'Video not found or access denied' });
    }

    // For now, return basic video analytics
    const analytics = {
      videoId: video._id,
      title: video.title,
      views: video.views,
      likes: video.likesCount,
      dislikes: video.dislikesCount,
      comments: video.commentsCount || 0,
      createdAt: video.createdAt,
      // Add more detailed analytics here as needed
      viewsOverTime: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        views: Math.floor(Math.random() * video.views / 30)
      }))
    };

    res.json(analytics);
  } catch (error) {
    console.error('Error fetching video analytics:', error);
    res.status(500).json({ error: 'Failed to fetch video analytics' });
  }
});

module.exports = router;
