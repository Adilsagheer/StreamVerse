import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import type { Video } from '../types';
import { formatNumber } from '../utils/numberUtils';
import { formatDistanceToNow } from '../utils/dateUtils';

const Shorts = () => {
  const [shorts, setShorts] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchShorts();
  }, []);

  const fetchShorts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/videos/shorts');
      setShorts(response.data.videos);
    } catch (error) {
      console.error('Error fetching shorts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < shorts.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleLike = async (videoId: string) => {
    try {
      await api.post(`/videos/${videoId}/like`);
      // Update the shorts state to reflect the like
      setShorts(prev => prev.map(short => 
        short._id === videoId 
          ? { ...short, likesCount: short.likesCount + 1 }
          : short
      ));
    } catch (error) {
      console.error('Error liking short:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
      </div>
    );
  }

  if (shorts.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">No Shorts Available</h2>
          <p className="text-gray-400">Check back later for new content!</p>
        </div>
      </div>
    );
  }

  const currentShort = shorts[currentIndex];

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Video Player */}
      <div className="absolute inset-0 flex items-center justify-center">
        <video
          key={currentShort._id}
          src={currentShort.videoUrl}
          autoPlay
          loop
          muted
          className="h-full w-auto max-w-full object-contain rounded-2xl shadow-2xl"
          poster={currentShort.thumbnailUrl}
        />
        {/* Gradient overlay for better text visibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none rounded-2xl"></div>
      </div>

      {/* Navigation Controls */}
      <div className="absolute top-1/2 left-6 transform -translate-y-1/2 z-20">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="p-4 bg-white bg-opacity-20 backdrop-blur-sm text-white rounded-2xl hover:bg-opacity-30 disabled:opacity-30 transition-all duration-200 transform hover:scale-110 shadow-2xl border border-white/20"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      <div className="absolute top-1/2 right-6 transform -translate-y-1/2 z-20">
        <button
          onClick={handleNext}
          disabled={currentIndex === shorts.length - 1}
          className="p-4 bg-white bg-opacity-20 backdrop-blur-sm text-white rounded-2xl hover:bg-opacity-30 disabled:opacity-30 transition-all duration-200 transform hover:scale-110 shadow-2xl border border-white/20"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Vertical Action Bar */}
      <div className="absolute right-6 bottom-32 z-20 flex flex-col gap-6">
        <button
          onClick={() => handleLike(currentShort._id)}
          className="flex flex-col items-center gap-2 p-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl hover:bg-opacity-30 transition-all duration-200 group"
        >
          <svg className="w-8 h-8 text-white group-hover:text-red-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="text-white text-sm font-semibold">{formatNumber(currentShort.likesCount)}</span>
        </button>

        <button className="flex flex-col items-center gap-2 p-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl hover:bg-opacity-30 transition-all duration-200 group">
          <svg className="w-8 h-8 text-white group-hover:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="text-white text-sm font-semibold">{formatNumber(currentShort.commentsCount || 0)}</span>
        </button>

        <button className="flex flex-col items-center gap-2 p-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl hover:bg-opacity-30 transition-all duration-200 group">
          <svg className="w-8 h-8 text-white group-hover:text-green-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
          </svg>
          <span className="text-white text-sm font-semibold">Share</span>
        </button>
      </div>

      {/* Content Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-8 z-10">
        <div className="flex items-end justify-between mr-32">
          {/* Video Info */}
          <div className="flex-1">
            <Link
              to={`/channel/${currentShort.owner.username}`}
              className="flex items-center gap-4 mb-4 group"
            >
              <div className="relative">
                <img
                  src={currentShort.owner.profilePicture}
                  alt={currentShort.owner.displayName}
                  className="w-14 h-14 rounded-full border-3 border-white shadow-2xl group-hover:scale-110 transition-transform duration-200"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h3 className="text-white font-bold text-lg group-hover:text-red-400 transition-colors">
                  {currentShort.owner.displayName}
                </h3>
                <p className="text-gray-300 text-sm flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {formatNumber(currentShort.owner.subscribersCount)} subscribers
                </p>
              </div>
            </Link>

            <h2 className="text-white text-xl font-bold mb-3 line-clamp-2 leading-tight">
              {currentShort.title}
            </h2>

            <div className="flex items-center gap-6 text-gray-300">
              <div className="flex items-center gap-1 bg-white bg-opacity-20 px-3 py-1 rounded-full backdrop-blur-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span className="font-semibold">{formatNumber(currentShort.views)}</span>
              </div>
              <div className="flex items-center gap-1 bg-white bg-opacity-20 px-3 py-1 rounded-full backdrop-blur-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-semibold">{formatDistanceToNow(currentShort.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-4">
            <button
              onClick={() => handleLike(currentShort._id)}
              className="flex flex-col items-center gap-1 text-white hover:text-red-400 transition-colors"
            >
              <div className="p-3 bg-black bg-opacity-50 rounded-full">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <span className="text-xs">{formatNumber(currentShort.likesCount)}</span>
            </button>

            <button className="flex flex-col items-center gap-1 text-white hover:text-blue-400 transition-colors">
              <div className="p-3 bg-black bg-opacity-50 rounded-full">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-xs">{formatNumber(currentShort.commentsCount || 0)}</span>
            </button>

            <button className="flex flex-col items-center gap-1 text-white hover:text-green-400 transition-colors">
              <div className="p-3 bg-black bg-opacity-50 rounded-full">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
              </div>
              <span className="text-xs">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
        <div className="flex gap-1">
          {shorts.map((_, index) => (
            <div
              key={index}
              className={`h-1 w-8 rounded-full transition-all ${
                index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Close Button */}
      <Link
        to="/"
        className="absolute top-4 right-4 p-3 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </Link>
    </div>
  );
};

export default Shorts;
