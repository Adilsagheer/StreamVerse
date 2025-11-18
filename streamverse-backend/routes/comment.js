const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Video = require('../models/Video');
const User = require('../models/User');
const verifyFirebaseToken = require('../middleware/auth');
const { createNotification } = require('./notification');

// Get comments for a video
router.get('/video/:videoId', async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = 'createdAt' } = req.query;

    // Get top-level comments (no parent)
    const comments = await Comment.find({ 
      video: req.params.videoId,
      parentComment: null 
    })
      .sort({ [sort]: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('author', 'username displayName profilePicture')
      .populate({
        path: 'replies',
        populate: {
          path: 'author',
          select: 'username displayName profilePicture'
        }
      });

    const count = await Comment.countDocuments({ 
      video: req.params.videoId,
      parentComment: null 
    });

    res.json({
      comments,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalComments: count
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add a comment
router.post('/', verifyFirebaseToken, async (req, res) => {
  try {
    const { content, videoId, parentCommentId } = req.body;

    const user = await User.findOne({ firebaseUid: req.user.uid });
    const video = await Video.findById(videoId);

    if (!user || !video) {
      return res.status(404).json({ error: 'User or video not found' });
    }

    const comment = new Comment({
      content,
      video: videoId,
      author: user._id,
      parentComment: parentCommentId || null
    });

    await comment.save();

    // If it's a reply, add to parent's replies array
    if (parentCommentId) {
      await Comment.findByIdAndUpdate(
        parentCommentId,
        { $push: { replies: comment._id } }
      );
      
      // Create notification for the parent comment author
      const parentComment = await Comment.findById(parentCommentId).populate('author');
      if (parentComment) {
        await createNotification(
          parentComment.author._id,
          user._id,
          'comment',
          `${user.displayName} replied to your comment on "${video.title}"`,
          video._id
        );
      }
    } else {
      // Only increment video's comment count for top-level comments
      video.commentsCount += 1;
      await video.save();
      
      // Create notification for video owner
      await createNotification(
        video.owner,
        user._id,
        'comment',
        `${user.displayName} commented on your video "${video.title}"`,
        video._id
      );
    }

    // Populate author info before sending response
    await comment.populate('author', 'username displayName profilePicture');

    res.status(201).json({
      message: 'Comment added successfully',
      comment
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update a comment
router.put('/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const { content } = req.body;
    const comment = await Comment.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Check if user owns the comment
    if (comment.author.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to edit this comment' });
    }

    comment.content = content;
    comment.isEdited = true;
    await comment.save();

    await comment.populate('author', 'username displayName profilePicture');

    res.json({
      message: 'Comment updated successfully',
      comment
    });
  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a comment
router.delete('/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Check if user owns the comment
    if (comment.author.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to delete this comment' });
    }

    // Delete all replies
    await Comment.deleteMany({ parentComment: comment._id });

    // Update video's comment count if it's a top-level comment
    if (!comment.parentComment) {
      const video = await Video.findById(comment.video);
      if (video) {
        video.commentsCount = Math.max(0, video.commentsCount - 1);
        await video.save();
      }
    } else {
      // Remove from parent's replies array
      await Comment.findByIdAndUpdate(
        comment.parentComment,
        { $pull: { replies: comment._id } }
      );
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Like a comment
router.post('/:id/like', verifyFirebaseToken, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!comment || !user) {
      return res.status(404).json({ error: 'Comment or user not found' });
    }

    const alreadyLiked = comment.likes.includes(user._id);
    const alreadyDisliked = comment.dislikes.includes(user._id);

    if (alreadyLiked) {
      // Remove like
      comment.likes = comment.likes.filter(id => id.toString() !== user._id.toString());
      comment.likesCount = Math.max(0, comment.likesCount - 1);
    } else {
      // Add like
      comment.likes.push(user._id);
      comment.likesCount += 1;

      // Remove dislike if exists
      if (alreadyDisliked) {
        comment.dislikes = comment.dislikes.filter(id => id.toString() !== user._id.toString());
        comment.dislikesCount = Math.max(0, comment.dislikesCount - 1);
      }
    }

    await comment.save();

    res.json({
      message: alreadyLiked ? 'Like removed' : 'Comment liked',
      likesCount: comment.likesCount,
      dislikesCount: comment.dislikesCount
    });
  } catch (error) {
    console.error('Error liking comment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Dislike a comment
router.post('/:id/dislike', verifyFirebaseToken, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!comment || !user) {
      return res.status(404).json({ error: 'Comment or user not found' });
    }

    const alreadyDisliked = comment.dislikes.includes(user._id);
    const alreadyLiked = comment.likes.includes(user._id);

    if (alreadyDisliked) {
      // Remove dislike
      comment.dislikes = comment.dislikes.filter(id => id.toString() !== user._id.toString());
      comment.dislikesCount = Math.max(0, comment.dislikesCount - 1);
    } else {
      // Add dislike
      comment.dislikes.push(user._id);
      comment.dislikesCount += 1;

      // Remove like if exists
      if (alreadyLiked) {
        comment.likes = comment.likes.filter(id => id.toString() !== user._id.toString());
        comment.likesCount = Math.max(0, comment.likesCount - 1);
      }
    }

    await comment.save();

    res.json({
      message: alreadyDisliked ? 'Dislike removed' : 'Comment disliked',
      likesCount: comment.likesCount,
      dislikesCount: comment.dislikesCount
    });
  } catch (error) {
    console.error('Error disliking comment:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
