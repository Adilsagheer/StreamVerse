# StreamVerse Backend

Backend API for StreamVerse - A YouTube-inspired video sharing platform.

## Features

- User authentication with Firebase Admin SDK
- Video upload metadata management
- Comments and replies system
- Like/dislike functionality for videos and comments
- Subscription system
- Watch history tracking
- Trending and recommended videos
- Search functionality
- User profiles and analytics

## Tech Stack

- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **Firebase Admin SDK** for authentication
- **Firebase Storage** for video and thumbnail storage

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/streamverse
FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket.appspot.com
JWT_SECRET=your-secret-key-here
```

### 3. Firebase Admin Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings > Service Accounts
4. Click "Generate New Private Key"
5. Save the downloaded JSON file as `firebase-admin-key.json` in the root directory

### 4. MongoDB Setup

Make sure MongoDB is installed and running on your machine:

```bash
# macOS (using Homebrew)
brew services start mongodb-community

# Or run manually
mongod --dbpath /path/to/data/directory
```

### 5. Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register/login user
- `GET /api/auth/me` - Get current user
- `GET /api/auth/verify` - Verify token

### Users
- `GET /api/users/profile/:username` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/:username/videos` - Get user's videos
- `GET /api/users/history` - Get watch history
- `GET /api/users/liked-videos` - Get liked videos

### Videos
- `POST /api/videos/upload` - Upload video metadata
- `GET /api/videos` - Get all videos (with pagination & filters)
- `GET /api/videos/trending` - Get trending videos
- `GET /api/videos/:id` - Get video by ID
- `POST /api/videos/:id/view` - Increment view count
- `POST /api/videos/:id/like` - Like/unlike video
- `POST /api/videos/:id/dislike` - Dislike/undislike video
- `PUT /api/videos/:id` - Update video
- `DELETE /api/videos/:id` - Delete video
- `GET /api/videos/recommended/:userId` - Get recommended videos

### Comments
- `GET /api/comments/video/:videoId` - Get video comments
- `POST /api/comments` - Add comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/like` - Like comment
- `POST /api/comments/:id/dislike` - Dislike comment

### Subscriptions
- `POST /api/subscriptions/:userId` - Subscribe/unsubscribe
- `GET /api/subscriptions/status/:userId` - Get subscription status
- `GET /api/subscriptions/my-subscriptions` - Get user's subscriptions
- `GET /api/subscriptions/feed` - Get subscription feed
- `PUT /api/subscriptions/notifications/:userId` - Toggle notifications

## Database Models

### User
- Firebase UID, email, username, displayName
- Profile picture, cover image, bio
- Subscribers, subscriptions, statistics
- Watch history, liked/disliked videos

### Video
- Title, description, URLs for video and thumbnail
- Owner, views, likes, dislikes, comments count
- Tags, category, visibility settings
- Timestamps

### Comment
- Content, video reference, author
- Parent comment (for replies)
- Likes, dislikes
- Timestamps

### Subscription
- Subscriber and subscribed-to user references
- Notification settings
- Timestamp

## License

ISC
