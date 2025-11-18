import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { watchLaterAPI } from '../api/services';
import VideoCard from '../components/VideoCard';
import type { Video } from '../types';

const WatchLater = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    fetchWatchLaterVideos();
  }, [currentUser, navigate]);

  const fetchWatchLaterVideos = async () => {
    try {
      const data = await watchLaterAPI.getWatchLater();
      setVideos(data);
    } catch (error) {
      console.error('Error fetching watch later videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchLater = async (videoId: string) => {
    try {
      await watchLaterAPI.removeFromWatchLater(videoId);
      setVideos(videos.filter(video => video._id !== videoId));
      setSelectedVideos(prev => {
        const newSet = new Set(prev);
        newSet.delete(videoId);
        return newSet;
      });
    } catch (error) {
      console.error('Error removing from watch later:', error);
    }
  };

  const clearAll = async () => {
    if (!confirm('Are you sure you want to remove all videos from Watch later?')) return;
    
    try {
      await watchLaterAPI.clearWatchLater();
      setVideos([]);
      setSelectedVideos(new Set());
    } catch (error) {
      console.error('Error clearing watch later:', error);
    }
  };

  const handleVideoSelect = (videoId: string) => {
    setSelectedVideos(prev => {
      const newSet = new Set(prev);
      if (newSet.has(videoId)) {
        newSet.delete(videoId);
      } else {
        newSet.add(videoId);
      }
      return newSet;
    });
  };

  const removeSelectedVideos = async () => {
    if (selectedVideos.size === 0) return;
    
    try {
      await Promise.all(
        Array.from(selectedVideos).map(videoId => watchLaterAPI.removeFromWatchLater(videoId))
      );
      setVideos(videos.filter(video => !selectedVideos.has(video._id)));
      setSelectedVideos(new Set());
      setShowBulkActions(false);
    } catch (error) {
      console.error('Error removing selected videos:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-gray-300 aspect-video rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Watch later</h1>
              <p className="text-gray-600">
                {videos.length === 0 ? 'No videos saved' : `${videos.length} video${videos.length !== 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          {videos.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowBulkActions(!showBulkActions)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                {showBulkActions ? 'Cancel' : 'Select'}
              </button>

              {showBulkActions && selectedVideos.size > 0 && (
                <button
                  onClick={removeSelectedVideos}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors"
                >
                  Remove ({selectedVideos.size})
                </button>
              )}

              <button
                onClick={clearAll}
                className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 font-medium transition-colors"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Videos Grid */}
        {videos.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No videos in Watch later</h3>
            <p className="text-gray-600 mb-4">Save videos to watch them later. Your list will show up here.</p>
            <Link
              to="/"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors inline-block"
            >
              Browse videos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <div key={video._id} className="relative">
                {showBulkActions && (
                  <div className="absolute top-2 left-2 z-10">
                    <input
                      type="checkbox"
                      checked={selectedVideos.has(video._id)}
                      onChange={() => handleVideoSelect(video._id)}
                      className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                  </div>
                )}
                
                <div className="relative group">
                  <VideoCard video={video} />
                  
                  {/* Remove from Watch Later button */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => removeFromWatchLater(video._id)}
                      className="p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                      title="Remove from Watch later"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  
                  {/* Added to Watch Later indicator */}
                  <div className="absolute bottom-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Watch later</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Play All Button */}
        {videos.length > 0 && (
          <div className="fixed bottom-6 right-6">
            <Link
              to={`/watch/${videos[0]._id}?playlist=watch-later`}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-4 rounded-full shadow-lg flex items-center gap-3 font-semibold transition-all transform hover:scale-105"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
              Play all
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchLater;
