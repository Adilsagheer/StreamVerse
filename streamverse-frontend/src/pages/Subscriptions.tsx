import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import type { Video } from '../types';
import { useAuth } from '../contexts/AuthContext';
import VideoCard from '../components/VideoCard';
import Sidebar from '../components/Sidebar';

const Subscriptions = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    fetchSubscriptionFeed();
  }, [currentUser]);

  const fetchSubscriptionFeed = async () => {
    try {
      const response = await api.get('/subscriptions/feed');
      setVideos(response.data.videos);
    } catch (error) {
      console.error('Error fetching subscription feed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="flex">
      <Sidebar />
      
      <main className="flex-1 p-6 bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Subscriptions</h1>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-300 aspect-video rounded-lg mb-2"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-3 bg-gray-300 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : videos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">No videos from your subscriptions yet</p>
            <p className="text-gray-400 mt-2">Subscribe to channels to see their latest videos here</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Subscriptions;
