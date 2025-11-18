const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150
  },
  description: {
    type: String,
    trim: true,
    maxlength: 5000
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  videos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video'
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  thumbnail: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Update thumbnail when videos change
playlistSchema.pre('save', async function(next) {
  if (this.videos.length > 0 && !this.thumbnail) {
    try {
      const Video = mongoose.model('Video');
      const firstVideo = await Video.findById(this.videos[0]);
      if (firstVideo) {
        this.thumbnail = firstVideo.thumbnailUrl;
      }
    } catch (error) {
      console.error('Error setting playlist thumbnail:', error);
    }
  }
  next();
});

module.exports = mongoose.model('Playlist', playlistSchema);
