# 🎥 StreamVerse

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB)](https://reactjs.org/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-68A063)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-MongoDB-47A248)](https://mongodb.com/)
[![Auth](https://img.shields.io/badge/Auth-Firebase-FFA611)](https://firebase.google.com/) 

A modern, full-stack video sharing platform inspired by YouTube, built with React, TypeScript, Node.js, and MongoDB. StreamVerse provides a complete video streaming experience with user authentication, video uploads, comments, subscriptions, and more.

## ✨ Features

### 🎬 Video Management
- **Video Upload & Streaming** - Upload videos with metadata and stream them seamlessly
- **Video Player** - Custom video player with controls and quality options
- **Thumbnails** - Auto-generated and custom thumbnail support
- **Categories & Tags** - Organize videos with categories and searchable tags
- **View Tracking** - Real-time view count and analytics

### 👥 User Experience
- **User Authentication** - Secure login/signup with Firebase Authentication
- **User Profiles** - Customizable user profiles with profile pictures and bios
- **Channel Pages** - Dedicated channel pages for each user
- **Search & Discovery** - Advanced search with suggestions and search history
- **Responsive Design** - Mobile-first design that works on all devices

### 🔔 Social Features
- **Comments System** - Threaded comments with replies
- **Like/Dislike** - Like and dislike videos and comments
- **Subscriptions** - Subscribe to channels with notification settings
- **Notifications** - Real-time notifications for channel activities
- **Watch History** - Track and manage viewing history
- **Watch Later** - Save videos to watch later
- **Liked Videos** - Access all liked videos in one place

### 📊 Analytics & Discovery
- **Trending Videos** - Discover what's trending
- **Recommended Videos** - Personalized video recommendations
- **Analytics Dashboard** - Channel analytics for creators
- **Search Suggestions** - Smart search suggestions and autocomplete

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite with Rolldown
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Video Player**: React Player
- **Authentication**: Firebase SDK

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Firebase Admin SDK
- **File Storage**: Firebase Storage + Cloudinary
- **File Upload**: Multer

### DevOps & Tools
- **Version Control**: Git
- **Package Manager**: npm
- **Development**: Nodemon for backend hot reload
- **Code Quality**: ESLint with TypeScript support

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud)
- Firebase project with Authentication and Storage enabled
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/StreamVerse.git
cd StreamVerse
```

### 2. Backend Setup
```bash
cd streamverse-backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

**Configure `.env` file:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/streamverse
FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket.appspot.com
JWT_SECRET=your-secret-key-here
NODE_ENV=development
```

**Setup Firebase Admin:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project → Project Settings → Service Accounts
3. Click "Generate New Private Key"
4. Save as `firebase-admin-key.json` in the backend root directory

**Start the backend server:**
```bash
npm run dev  # Development mode with auto-reload
# or
npm start    # Production mode
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd ../streamverse-frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

**Configure `.env` file:**
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
```

**Start the frontend development server:**
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Database Setup
Make sure MongoDB is running:
```bash
# macOS (using Homebrew)
brew services start mongodb-community

# Ubuntu
sudo systemctl start mongod

# Windows
net start MongoDB
```

## 📁 Project Structure

```
StreamVerse/
├── streamverse-backend/          # Node.js backend
│   ├── config/                   # Configuration files
│   │   └── cloudinary.js        # Cloudinary setup
│   ├── middleware/               # Express middleware
│   │   └── auth.js              # Authentication middleware
│   ├── models/                   # MongoDB models
│   │   ├── User.js
│   │   ├── Video.js
│   │   ├── Comment.js
│   │   ├── Subscription.js
│   │   ├── Playlist.js
│   │   └── Notification.js
│   ├── routes/                   # API routes
│   │   ├── auth.js
│   │   ├── video.js
│   │   ├── user.js
│   │   ├── comment.js
│   │   ├── subscription.js
│   │   ├── upload.js
│   │   ├── analytics.js
│   │   ├── notification.js
│   │   ├── playlist.js
│   │   └── watchlater.js
│   ├── firebase-admin-key.json   # Firebase service account key
│   ├── server.js                 # Main server file
│   └── package.json
│
└── streamverse-frontend/         # React frontend
    ├── src/
    │   ├── api/                  # API services
    │   │   ├── axios.ts
    │   │   └── services.ts
    │   ├── components/           # Reusable components
    │   │   ├── Navbar.tsx
    │   │   ├── Sidebar.tsx
    │   │   ├── VideoCard.tsx
    │   │   └── CommentSection.tsx
    │   ├── contexts/             # React contexts
    │   │   └── AuthContext.tsx
    │   ├── pages/                # Page components
    │   │   ├── Home.tsx
    │   │   ├── VideoPlayer.tsx
    │   │   ├── Upload.tsx
    │   │   ├── Channel.tsx
    │   │   ├── Search.tsx
    │   │   ├── Login.tsx
    │   │   ├── Signup.tsx
    │   │   └── [others...]
    │   ├── types/                # TypeScript type definitions
    │   │   └── index.ts
    │   ├── utils/                # Utility functions
    │   │   ├── dateUtils.ts
    │   │   └── numberUtils.ts
    │   ├── config/               # Configuration
    │   │   └── firebase.ts
    │   ├── App.tsx
    │   └── main.tsx
    ├── public/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── tsconfig.json
    └── vite.config.ts
```

## 🔗 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register/login user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/auth/verify` | Verify token |

### Videos
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/videos/upload` | Upload video metadata |
| GET | `/api/videos` | Get all videos (with pagination) |
| GET | `/api/videos/trending` | Get trending videos |
| GET | `/api/videos/:id` | Get video by ID |
| POST | `/api/videos/:id/view` | Increment view count |
| POST | `/api/videos/:id/like` | Like/unlike video |
| PUT | `/api/videos/:id` | Update video |
| DELETE | `/api/videos/:id` | Delete video |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile/:username` | Get user profile |
| PUT | `/api/users/profile` | Update profile |
| GET | `/api/users/:username/videos` | Get user's videos |
| GET | `/api/users/history` | Get watch history |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments/video/:videoId` | Get video comments |
| POST | `/api/comments` | Add comment |
| PUT | `/api/comments/:id` | Update comment |
| DELETE | `/api/comments/:id` | Delete comment |

### Subscriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/subscriptions/:userId` | Subscribe/unsubscribe |
| GET | `/api/subscriptions/my-subscriptions` | Get user's subscriptions |
| GET | `/api/subscriptions/feed` | Get subscription feed |

## 🤝 Contributing

We welcome contributions to StreamVerse! Here's how you can help:

### Getting Started
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
5. Push to the branch (`git push origin feature/AmazingFeature`)
6. Open a Pull Request

### Development Guidelines
- Follow the existing code style and conventions
- Write meaningful commit messages
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

### Bug Reports
If you find a bug, please create an issue with:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Firebase for authentication and storage services
- MongoDB for the database solution
- Cloudinary for media management
- React and the amazing open-source community
- All contributors who help improve this project

## 📞 Support

If you have any questions or need help, please:
- Open an issue on GitHub
- Check the documentation
- Join our community discussions

---
<img width="1438" height="683" alt="Screenshot 2025-11-18 at 11 13 51 AM" src="https://github.com/user-attachments/assets/3527a92e-6d1a-449d-9c24-f25eb08695d3" />
<img width="1440" height="684" alt="Screenshot 2025-11-18 at 11 14 17 AM" src="https://github.com/user-attachments/assets/3fdb4008-fa44-4ad8-b11a-202f98d49688" />

<div align="center">
  <h3>⭐ If you found this project helpful, please give it a star! ⭐</h3>
  <p>Made with ❤️ by the StreamVerse Team</p>
</div>
