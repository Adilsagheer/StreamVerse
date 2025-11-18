const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const Video = require('../models/Video');
const verifyFirebaseToken = require('../middleware/auth');

// Subscribe to a channel
router.post('/:userId', verifyFirebaseToken, async (req, res) => {
  try {
    const subscriber = await User.findOne({ firebaseUid: req.user.uid });
    const channelToSubscribe = await User.findById(req.params.userId);

    if (!subscriber || !channelToSubscribe) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if trying to subscribe to self
    if (subscriber._id.toString() === channelToSubscribe._id.toString()) {
      return res.status(400).json({ error: 'Cannot subscribe to yourself' });
    }

    // Check if already subscribed
    const existingSubscription = await Subscription.findOne({
      subscriber: subscriber._id,
      subscribedTo: channelToSubscribe._id
    });

    if (existingSubscription) {
      // Unsubscribe
      await Subscription.findByIdAndDelete(existingSubscription._id);

      // Update user documents
      subscriber.subscribedTo = subscriber.subscribedTo.filter(
        id => id.toString() !== channelToSubscribe._id.toString()
      );
      channelToSubscribe.subscribers = channelToSubscribe.subscribers.filter(
        id => id.toString() !== subscriber._id.toString()
      );
      channelToSubscribe.subscribersCount = Math.max(0, channelToSubscribe.subscribersCount - 1);

      await subscriber.save();
      await channelToSubscribe.save();

      return res.json({
        message: 'Unsubscribed successfully',
        subscribed: false,
        subscribersCount: channelToSubscribe.subscribersCount
      });
    }

    // Create new subscription
    const subscription = new Subscription({
      subscriber: subscriber._id,
      subscribedTo: channelToSubscribe._id
    });

    await subscription.save();

    // Update user documents
    subscriber.subscribedTo.push(channelToSubscribe._id);
    channelToSubscribe.subscribers.push(subscriber._id);
    channelToSubscribe.subscribersCount += 1;

    await subscriber.save();
    await channelToSubscribe.save();

    res.status(201).json({
      message: 'Subscribed successfully',
      subscribed: true,
      subscribersCount: channelToSubscribe.subscribersCount
    });
  } catch (error) {
    console.error('Error managing subscription:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get subscription status
router.get('/status/:userId', verifyFirebaseToken, async (req, res) => {
  try {
    const subscriber = await User.findOne({ firebaseUid: req.user.uid });

    if (!subscriber) {
      return res.status(404).json({ error: 'User not found' });
    }

    const subscription = await Subscription.findOne({
      subscriber: subscriber._id,
      subscribedTo: req.params.userId
    });

    res.json({
      subscribed: !!subscription,
      notificationsEnabled: subscription?.notificationsEnabled || false
    });
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user's subscriptions
router.get('/my-subscriptions', verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid })
      .populate('subscribedTo', 'username displayName profilePicture subscribersCount totalVideos');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ subscriptions: user.subscribedTo });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get feed from subscribed channels
router.get('/feed', verifyFirebaseToken, async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;

    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get videos from subscribed channels
    const videos = await Video.find({
      owner: { $in: user.subscribedTo },
      isPublished: true,
      visibility: 'public'
    })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('owner', 'username displayName profilePicture subscribersCount');

    const count = await Video.countDocuments({
      owner: { $in: user.subscribedTo },
      isPublished: true,
      visibility: 'public'
    });

    res.json({
      videos,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalVideos: count
    });
  } catch (error) {
    console.error('Error fetching subscription feed:', error);
    res.status(500).json({ error: error.message });
  }
});

// Toggle notification settings
router.put('/notifications/:userId', verifyFirebaseToken, async (req, res) => {
  try {
    const subscriber = await User.findOne({ firebaseUid: req.user.uid });

    if (!subscriber) {
      return res.status(404).json({ error: 'User not found' });
    }

    const subscription = await Subscription.findOne({
      subscriber: subscriber._id,
      subscribedTo: req.params.userId
    });

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    subscription.notificationsEnabled = !subscription.notificationsEnabled;
    await subscription.save();

    res.json({
      message: 'Notification settings updated',
      notificationsEnabled: subscription.notificationsEnabled
    });
  } catch (error) {
    console.error('Error updating notification settings:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
