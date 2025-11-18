const express = require('express');
const router = express.Router();
const Video = require('../models/Video');
const User = require('../models/User');
const Comment = require('../models/Comment');
const verifyFirebaseToken = require('../middleware/auth');
const { createNotification } = require('./notification');

// Upload video metadata (actual file upload handled by Firebase Storage on frontend)
router.post('/upload', verifyFirebaseToken, async (req, res) => {
  console.log('\n🎬 ===== VIDEO UPLOAD REQUEST =====');
  console.log('📝 Request body:', JSON.stringify(req.body, null, 2));
  console.log('👤 Authenticated user UID:', req.user?.uid);
  
  try {
    const { title, description, videoUrl, thumbnailUrl, duration, tags, category } = req.body;
    
    // Validate required fields
    if (!title || !videoUrl) {
      console.log('❌ Validation failed: Missing required fields');
      console.log('  - title:', title ? '✅' : '❌');
      console.log('  - videoUrl:', videoUrl ? '✅' : '❌');
      return res.status(400).json({ 
        error: 'Missing required fields',
        details: {
          title: !title ? 'Title is required' : null,
          videoUrl: !videoUrl ? 'Video URL is required' : null
        }
      });
    }
    
    console.log('🔍 Looking for user with Firebase UID:', req.user.uid);
    const user = await User.findOne({ firebaseUid: req.user.uid });
    
    if (!user) {
      console.log('❌ User not found in database');
      console.log('  - Searched for firebaseUid:', req.user.uid);
      return res.status(404).json({ 
        error: 'User not found',
        details: 'Please make sure you are registered. Try signing out and signing in again.'
      });
    }
    
    console.log('✅ User found:', {
      _id: user._id,
      username: user.username,
      email: user.email
    });

    console.log('📦 Creating video document...');
    const video = new Video({
      title,
      description,
      videoUrl,
      thumbnailUrl,
      duration: duration || 0,
      owner: user._id,
      tags: tags || [],
      category: category || 'Other'
    });

    console.log('💾 Saving video to database...');
    await video.save();
    console.log('✅ Video saved with ID:', video._id);

    // Update user's total videos count
    console.log('📊 Updating user total videos count...');
    user.totalVideos += 1;
    await user.save();
    console.log('✅ User updated. Total videos:', user.totalVideos);

    console.log('🎉 Video upload completed successfully!');
    console.log('===== END VIDEO UPLOAD =====\n');
    
    res.status(201).json({
      message: 'Video uploaded successfully',
      video
    });
  } catch (error) {
    console.error('\n❌ ===== VIDEO UPLOAD ERROR =====');
    console.error('Error type:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('===== END ERROR =====\n');
    
    res.status(500).json({ 
      error: 'Failed to upload video',
      details: error.message,
      type: error.name
    });
  }
});

// Get all videos (with pagination and filters)
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      category, 
      search, 
      sort = 'createdAt',
      order = 'desc',
      sortBy,
      duration,
      uploadDate 
    } = req.query;

    const query = { isPublished: true, visibility: 'public' };

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Search by title, description, or tags
    if (search) {
      query.$text = { $search: search };
    }

    // Duration filter
    if (duration) {
      if (duration === 'short') {
        query.duration = { $lt: 240 }; // Less than 4 minutes
      } else if (duration === 'medium') {
        query.duration = { $gte: 240, $lt: 1200 }; // 4-20 minutes
      } else if (duration === 'long') {
        query.duration = { $gte: 1200 }; // 20+ minutes
      }
    }

    // Upload date filter
    if (uploadDate) {
      const now = new Date();
      let dateFilter;
      
      if (uploadDate === 'hour') {
        dateFilter = new Date(now.getTime() - 60 * 60 * 1000);
      } else if (uploadDate === 'today') {
        dateFilter = new Date(now.setHours(0, 0, 0, 0));
      } else if (uploadDate === 'week') {
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      } else if (uploadDate === 'month') {
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      } else if (uploadDate === 'year') {
        dateFilter = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      }
      
      if (dateFilter) {
        query.createdAt = { $gte: dateFilter };
      }
    }

    // Sorting options
    let sortOptions = {};
    if (sortBy) {
      if (sortBy === 'upload_date') {
        sortOptions.createdAt = -1;
      } else if (sortBy === 'view_count') {
        sortOptions.views = -1;
      } else if (sortBy === 'rating') {
        sortOptions.likesCount = -1;
      } else {
        // Default relevance sorting for search
        sortOptions = search ? { score: { $meta: 'textScore' } } : { createdAt: -1 };
      }
    } else {
      sortOptions[sort] = order === 'asc' ? 1 : -1;
    }

    const videos = await Video.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('owner', 'username displayName profilePicture subscribersCount');

    const count = await Video.countDocuments(query);

    res.json({
      videos,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalVideos: count
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get trending videos (based on views and recent activity)
router.get('/trending', async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;

    // Get videos from the last 7 days, sorted by views
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const videos = await Video.find({
      isPublished: true,
      visibility: 'public',
      createdAt: { $gte: sevenDaysAgo }
    })
      .sort({ views: -1, likesCount: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('owner', 'username displayName profilePicture subscribersCount');

    const count = await Video.countDocuments({
      isPublished: true,
      visibility: 'public',
      createdAt: { $gte: sevenDaysAgo }
    });

    res.json({
      videos,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalVideos: count
    });
  } catch (error) {
    console.error('Error fetching trending videos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get video by ID
router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('owner', 'username displayName profilePicture subscribersCount bio');

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    res.json({ video });
  } catch (error) {
    console.error('Error fetching video:', error);
    res.status(500).json({ error: error.message });
  }
});

// Increment video views
router.post('/:id/view', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    video.views += 1;
    await video.save();

    // Update owner's total views
    const owner = await User.findById(video.owner);
    if (owner) {
      owner.totalViews += 1;
      await owner.save();
    }

    // Add to watch history if user is authenticated
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (token) {
      try {
        const { admin } = require('../server');
        const decodedToken = await admin.auth().verifyIdToken(token);
        const user = await User.findOne({ firebaseUid: decodedToken.uid });
        
        if (user) {
          // Remove if already in history, then add to beginning
          user.watchHistory = user.watchHistory.filter(
            item => item.video.toString() !== video._id.toString()
          );
          user.watchHistory.unshift({ video: video._id, watchedAt: new Date() });
          
          // Keep only last 100 videos in history
          if (user.watchHistory.length > 100) {
            user.watchHistory = user.watchHistory.slice(0, 100);
          }
          
          await user.save();

          // Create notification for video owner (only for first few views to avoid spam)
          if (video.views <= 10) {
            await createNotification(
              video.owner,
              user._id,
              'view',
              `${user.displayName} watched your video "${video.title}"`,
              video._id
            );
          }
        }
      } catch (authError) {
        // User not authenticated, just increment view count
        console.log('Anonymous view');
      }
    }

    res.json({ message: 'View counted', views: video.views });
  } catch (error) {
    console.error('Error incrementing views:', error);
    res.status(500).json({ error: error.message });
  }
});

// Like a video
router.post('/:id/like', verifyFirebaseToken, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!video || !user) {
      return res.status(404).json({ error: 'Video or user not found' });
    }

    const alreadyLiked = video.likes.includes(user._id);
    const alreadyDisliked = video.dislikes.includes(user._id);

    if (alreadyLiked) {
      // Remove like
      video.likes = video.likes.filter(id => id.toString() !== user._id.toString());
      video.likesCount = Math.max(0, video.likesCount - 1);
      user.likedVideos = user.likedVideos.filter(id => id.toString() !== video._id.toString());
    } else {
      // Add like
      video.likes.push(user._id);
      video.likesCount += 1;
      user.likedVideos.push(video._id);

      // Remove dislike if exists
      if (alreadyDisliked) {
        video.dislikes = video.dislikes.filter(id => id.toString() !== user._id.toString());
        video.dislikesCount = Math.max(0, video.dislikesCount - 1);
        user.dislikedVideos = user.dislikedVideos.filter(id => id.toString() !== video._id.toString());
      }

      // Create notification for video owner
      await createNotification(
        video.owner,
        user._id,
        'like',
        `${user.displayName} liked your video "${video.title}"`,
        video._id
      );
    }

    await video.save();
    await user.save();

    res.json({
      message: alreadyLiked ? 'Like removed' : 'Video liked',
      likesCount: video.likesCount,
      dislikesCount: video.dislikesCount,
      userLiked: !alreadyLiked,
      userDisliked: false
    });
  } catch (error) {
    console.error('Error liking video:', error);
    res.status(500).json({ error: error.message });
  }
});

// Dislike a video
router.post('/:id/dislike', verifyFirebaseToken, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!video || !user) {
      return res.status(404).json({ error: 'Video or user not found' });
    }

    const alreadyDisliked = video.dislikes.includes(user._id);
    const alreadyLiked = video.likes.includes(user._id);

    if (alreadyDisliked) {
      // Remove dislike
      video.dislikes = video.dislikes.filter(id => id.toString() !== user._id.toString());
      video.dislikesCount = Math.max(0, video.dislikesCount - 1);
      user.dislikedVideos = user.dislikedVideos.filter(id => id.toString() !== video._id.toString());
    } else {
      // Add dislike
      video.dislikes.push(user._id);
      video.dislikesCount += 1;
      user.dislikedVideos.push(video._id);

      // Remove like if exists
      if (alreadyLiked) {
        video.likes = video.likes.filter(id => id.toString() !== user._id.toString());
        video.likesCount = Math.max(0, video.likesCount - 1);
        user.likedVideos = user.likedVideos.filter(id => id.toString() !== video._id.toString());
      }
    }

    await video.save();
    await user.save();

    res.json({
      message: alreadyDisliked ? 'Dislike removed' : 'Video disliked',
      likesCount: video.likesCount,
      dislikesCount: video.dislikesCount,
      userLiked: false,
      userDisliked: !alreadyDisliked
    });
  } catch (error) {
    console.error('Error disliking video:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update video
router.put('/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Check if user owns the video
    if (video.owner.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to edit this video' });
    }

    const { title, description, thumbnailUrl, tags, category, visibility } = req.body;

    if (title) video.title = title;
    if (description) video.description = description;
    if (thumbnailUrl) video.thumbnailUrl = thumbnailUrl;
    if (tags) video.tags = tags;
    if (category) video.category = category;
    if (visibility) video.visibility = visibility;

    await video.save();

    res.json({
      message: 'Video updated successfully',
      video
    });
  } catch (error) {
    console.error('Error updating video:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete video
router.delete('/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Check if user owns the video
    if (video.owner.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to delete this video' });
    }

    // Delete all comments associated with this video
    await Comment.deleteMany({ video: video._id });

    // Update user's total videos count
    user.totalVideos = Math.max(0, user.totalVideos - 1);
    await user.save();

    await Video.findByIdAndDelete(req.params.id);

    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Error deleting video:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get recommended videos based on watch history
router.get('/recommended/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('watchHistory.video');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get categories from watch history
    const watchedCategories = user.watchHistory
      .filter(item => item.video)
      .map(item => item.video.category);

    // Get unique categories
    const uniqueCategories = [...new Set(watchedCategories)];

    // Find videos from these categories, excluding already watched
    const watchedVideoIds = user.watchHistory
      .filter(item => item.video)
      .map(item => item.video._id);

    const recommendedVideos = await Video.find({
      category: { $in: uniqueCategories },
      _id: { $nin: watchedVideoIds },
      isPublished: true,
      visibility: 'public'
    })
      .limit(20)
      .sort({ views: -1, createdAt: -1 })
      .populate('owner', 'username displayName profilePicture subscribersCount');

    res.json({ videos: recommendedVideos });
  } catch (error) {
    console.error('Error fetching recommended videos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get search suggestions
router.get('/suggestions', async (req, res) => {
  try {
    const { q: query } = req.query;
    
    if (!query || query.length < 2) {
      return res.json([]);
    }

    // Get unique titles and tags that match the query
    const suggestions = await Video.aggregate([
      {
        $match: {
          $or: [
            { title: { $regex: query, $options: 'i' } },
            { tags: { $elemMatch: { $regex: query, $options: 'i' } } }
          ],
          visibility: 'public',
          isPublished: true
        }
      },
      {
        $project: {
          suggestions: {
            $concatArrays: [
              [{ $substr: ['$title', 0, -1] }],
              '$tags'
            ]
          }
        }
      },
      { $unwind: '$suggestions' },
      {
        $match: {
          suggestions: { $regex: query, $options: 'i' }
        }
      },
      {
        $group: {
          _id: '$suggestions',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 8 },
      {
        $project: {
          _id: 0,
          suggestion: '$_id'
        }
      }
    ]);

    const suggestionStrings = suggestions.map(s => s.suggestion);
    res.json(suggestionStrings);
  } catch (error) {
    console.error('Error getting search suggestions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
