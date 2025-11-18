import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import type { User, Video } from '../types';
import { useAuth } from '../contexts/AuthContext';
import VideoCard from '../components/VideoCard';
import { formatNumber } from '../utils/numberUtils';

const Channel = () => {
  const { username } = useParams<{ username: string }>();
  const { currentUser } = useAuth();
  const [channel, setChannel] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [activeTab, setActiveTab] = useState<'videos' | 'about'>('videos');

  useEffect(() => {
    if (username) {
      fetchChannel();
      fetchChannelVideos();
    }
  }, [username]);

  const fetchChannel = async () => {
    try {
      const response = await api.get(`/users/profile/${username}`);
      setChannel(response.data.user);

      if (currentUser) {
        const subResponse = await api.get(`/subscriptions/status/${response.data.user._id}`);
        setSubscribed(subResponse.data.subscribed);
      }
    } catch (error) {
      console.error('Error fetching channel:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChannelVideos = async () => {
    try {
      const response = await api.get(`/users/${username}/videos`);
      setVideos(response.data.videos);
    } catch (error) {
      console.error('Error fetching channel videos:', error);
    }
  };

  const handleSubscribe = async () => {
    if (!currentUser) {
      alert('Please login to subscribe');
      return;
    }

    try {
      const response = await api.post(`/subscriptions/${channel?._id}`);
      setSubscribed(response.data.subscribed);
      if (channel) {
        setChannel({
          ...channel,
          subscribersCount: response.data.subscribersCount,
        });
      }
    } catch (error) {
      console.error('Error subscribing:', error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-48 bg-gray-300 rounded-lg mb-4"></div>
          <div className="h-8 bg-gray-300 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-300 rounded w-1/4"></div>
        </div>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="max-w-7xl mx-auto p-6 text-center">
        <p className="text-gray-500 text-lg">Channel not found</p>
        <Link to="/" className="text-blue-600 hover:underline mt-4 inline-block">
          Go back to home
        </Link>
      </div>
    );
  }

  const isOwnChannel = currentUser?._id === channel._id;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Cover Image */}
      {channel.coverImage && (
        <div className="w-full h-48 md:h-64 bg-gradient-to-r from-blue-500 to-purple-600">
          <img
            src={channel.coverImage}
            alt="Channel cover"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Channel Info */}
      <div className="p-6">
        <div className="flex items-start gap-6 mb-6">
          <img
            src={channel.profilePicture}
            alt={channel.displayName}
            className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
          />
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-1">{channel.displayName}</h1>
            <p className="text-gray-600 mb-2">@{channel.username}</p>
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
              <span>{formatNumber(channel.subscribersCount)} subscribers</span>
              <span>•</span>
              <span>{formatNumber(channel.totalVideos)} videos</span>
              <span>•</span>
              <span>{formatNumber(channel.totalViews)} views</span>
            </div>

            {isOwnChannel ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/upload"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Upload Video
                </Link>
                <Link
                  to="/upload?type=short"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-full hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Upload Short
                </Link>
                <Link
                  to="/analytics"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Analytics
                </Link>
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Settings
                </Link>
              </div>
            ) : (
              <button
                onClick={handleSubscribe}
                className={`px-8 py-3 rounded-full font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg ${
                  subscribed
                    ? 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 hover:from-gray-300 hover:to-gray-400'
                    : 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700'
                }`}
              >
                {subscribed ? (
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Subscribed
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Subscribe
                  </div>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('videos')}
              className={`pb-3 font-semibold ${
                activeTab === 'videos'
                  ? 'border-b-2 border-red-600 text-red-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Videos
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`pb-3 font-semibold ${
                activeTab === 'about'
                  ? 'border-b-2 border-red-600 text-red-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              About
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'videos' ? (
          <div>
            {videos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {videos.map((video) => (
                  <VideoCard key={video._id} video={video} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-500">This channel has no videos yet</p>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold mb-4">About</h2>
            {channel.bio ? (
              <p className="text-gray-700 whitespace-pre-wrap">{channel.bio}</p>
            ) : (
              <p className="text-gray-500">No description available</p>
            )}
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-gray-600">
                Joined {new Date(channel.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Channel;
