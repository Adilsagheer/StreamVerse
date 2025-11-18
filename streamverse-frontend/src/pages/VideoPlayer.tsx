import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import type { Video } from '../types';
import { useAuth } from '../contexts/AuthContext';
import CommentSection from '../components/CommentSection';
import VideoCard from '../components/VideoCard';
import { formatDistanceToNow } from '../utils/dateUtils';
import { formatNumber } from '../utils/numberUtils';

const VideoPlayer = () => {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [relatedVideos, setRelatedVideos] = useState<Video[]>([]);
  const viewCountedRef = useRef<Set<string>>(new Set());
  const viewCountTimeoutRef = useRef<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [videoSettings, setVideoSettings] = useState({
    quality: 'Auto',
    playbackSpeed: 1,
    volume: 1,
    autoplay: true,
    subtitles: false,
    annotations: true,
    ambientMode: false
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  // Close settings when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    };

    if (showSettings) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettings]);

  useEffect(() => {
    if (id) {
      fetchVideo();
      fetchRelatedVideos();
    }

    // Cleanup timeout on unmount or id change
    return () => {
      if (viewCountTimeoutRef.current) {
        clearTimeout(viewCountTimeoutRef.current);
      }
    };
  }, [id]);

  const fetchVideo = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/videos/${id}`);
      setVideo(response.data.video);
      
      // Clear any existing timeout
      if (viewCountTimeoutRef.current) {
        clearTimeout(viewCountTimeoutRef.current);
      }
      
      // Increment view count only once per video with a delay to prevent double counting
      if (id && !viewCountedRef.current.has(id)) {
        viewCountTimeoutRef.current = setTimeout(async () => {
          try {
            await api.post(`/videos/${id}/view`);
            viewCountedRef.current.add(id);
          } catch (error) {
            console.error('Error incrementing view count:', error);
          }
        }, 1000); // 1 second delay to ensure single count
      }

      // Check subscription status
      if (currentUser) {
        const subResponse = await api.get(`/subscriptions/status/${response.data.video.owner._id}`);
        setSubscribed(subResponse.data.subscribed);
      }
    } catch (error) {
      console.error('Error fetching video:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedVideos = async () => {
    try {
      const response = await api.get('/videos', { params: { limit: 10 } });
      setRelatedVideos(response.data.videos.filter((v: Video) => v._id !== id));
    } catch (error) {
      console.error('Error fetching related videos:', error);
    }
  };

  const handleLike = async () => {
    if (!currentUser) {
      alert('Please login to like videos');
      return;
    }

    try {
      const response = await api.post(`/videos/${id}/like`);
      setLiked(response.data.userLiked);
      setDisliked(response.data.userDisliked);
      if (video) {
        setVideo({
          ...video,
          likesCount: response.data.likesCount,
          dislikesCount: response.data.dislikesCount,
        });
      }
    } catch (error) {
      console.error('Error liking video:', error);
    }
  };

  const handleDislike = async () => {
    if (!currentUser) {
      alert('Please login to dislike videos');
      return;
    }

    try {
      const response = await api.post(`/videos/${id}/dislike`);
      setLiked(response.data.userLiked);
      setDisliked(response.data.userDisliked);
      if (video) {
        setVideo({
          ...video,
          likesCount: response.data.likesCount,
          dislikesCount: response.data.dislikesCount,
        });
      }
    } catch (error) {
      console.error('Error disliking video:', error);
    }
  };

  const handleSubscribe = async () => {
    if (!currentUser) {
      alert('Please login to subscribe');
      return;
    }

    try {
      const response = await api.post(`/subscriptions/${video?.owner._id}`);
      setSubscribed(response.data.subscribed);
      if (video) {
        setVideo({
          ...video,
          owner: {
            ...video.owner,
            subscribersCount: response.data.subscribersCount,
          },
        });
      }
    } catch (error) {
      console.error('Error subscribing:', error);
    }
  };

  const handleSettingsChange = (setting: string, value: any) => {
    setVideoSettings(prev => ({ ...prev, [setting]: value }));
    
    if (videoRef.current) {
      switch (setting) {
        case 'playbackSpeed':
          videoRef.current.playbackRate = value;
          break;
        case 'volume':
          videoRef.current.volume = value;
          break;
        default:
          break;
      }
    }
  };

  const qualityOptions = ['Auto', '1080p', '720p', '480p', '360p', '240p'];
  const speedOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="bg-gray-300 aspect-video rounded-lg mb-4"></div>
          <div className="h-8 bg-gray-300 rounded mb-4"></div>
          <div className="h-20 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="max-w-7xl mx-auto p-6 text-center">
        <p className="text-gray-500 text-lg">Video not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Video Player */}
            <div className="relative bg-black rounded-2xl overflow-hidden shadow-2xl mb-6 group">
              <video
                ref={videoRef}
                src={video.videoUrl}
                controls
                className="w-full aspect-video"
                controlsList="nodownload"
                poster={video.thumbnailUrl}
                onLoadedMetadata={() => {
                  if (videoRef.current) {
                    videoRef.current.playbackRate = videoSettings.playbackSpeed;
                    videoRef.current.volume = videoSettings.volume;
                  }
                }}
              >
                Your browser does not support the video tag.
              </video>
              
              {/* Custom Video Controls Overlay */}
              <div className="absolute bottom-4 right-4 flex items-center gap-2 z-10">
                {/* Settings Button */}
                <div className="relative" ref={settingsRef}>
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className={`p-2.5 bg-black/60 backdrop-blur-sm text-white rounded-lg hover:bg-black/75 transition-all duration-200 border border-white/20 ${
                      showSettings ? 'bg-black/80 ring-2 ring-white/30' : ''
                    }`}
                    title="Settings"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>

                  {/* Settings Menu - YouTube Style */}
                  {showSettings && (
                    <div className="absolute bottom-full right-0 mb-3 w-72 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 text-gray-900 overflow-hidden animate-in slide-in-from-bottom-2 fade-in duration-300">
                      {/* Header */}
                      <div className="px-4 py-3 border-b border-gray-200/50 bg-gray-50/50">
                        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Settings
                        </h3>
                      </div>

                      <div className="p-1">
                        {/* Quality Setting */}
                        <div className="hover:bg-gray-100/80 rounded-xl transition-colors duration-200">
                          <div className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                              </div>
                              <span className="font-medium text-gray-700">Quality</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500">{videoSettings.quality}</span>
                              <select
                                value={videoSettings.quality}
                                onChange={(e) => handleSettingsChange('quality', e.target.value)}
                                className="bg-transparent text-gray-700 text-sm font-medium focus:outline-none cursor-pointer hover:text-blue-600 transition-colors"
                              >
                                {qualityOptions.map(quality => (
                                  <option key={quality} value={quality}>{quality}</option>
                                ))}
                              </select>
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                            </div>
                          </div>
                        </div>

                        {/* Playback Speed */}
                        <div className="hover:bg-gray-100/80 rounded-xl transition-colors duration-200">
                          <div className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                              <span className="font-medium text-gray-700">Playback speed</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500">
                                {videoSettings.playbackSpeed === 1 ? 'Normal' : `${videoSettings.playbackSpeed}x`}
                              </span>
                              <select
                                value={videoSettings.playbackSpeed}
                                onChange={(e) => handleSettingsChange('playbackSpeed', parseFloat(e.target.value))}
                                className="bg-transparent text-gray-700 text-sm font-medium focus:outline-none cursor-pointer hover:text-green-600 transition-colors"
                              >
                                {speedOptions.map(speed => (
                                  <option key={speed} value={speed}>
                                    {speed === 1 ? 'Normal' : `${speed}x`}
                                  </option>
                                ))}
                              </select>
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                            </div>
                          </div>
                        </div>

                        {/* Subtitles */}
                        <div className="hover:bg-gray-100/80 rounded-xl transition-colors duration-200">
                          <div className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-yellow-50 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                </svg>
                              </div>
                              <span className="font-medium text-gray-700">Subtitles/CC</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500">{videoSettings.subtitles ? 'On' : 'Off'}</span>
                              <button
                                onClick={() => handleSettingsChange('subtitles', !videoSettings.subtitles)}
                                className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                                  videoSettings.subtitles ? 'bg-blue-600' : 'bg-gray-300'
                                }`}
                              >
                                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 shadow-sm ${
                                  videoSettings.subtitles ? 'translate-x-5' : 'translate-x-0.5'
                                }`}></div>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Annotations */}
                        <div className="hover:bg-gray-100/80 rounded-xl transition-colors duration-200">
                          <div className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-purple-50 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                </svg>
                              </div>
                              <span className="font-medium text-gray-700">Annotations</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500">{videoSettings.annotations ? 'On' : 'Off'}</span>
                              <button
                                onClick={() => handleSettingsChange('annotations', !videoSettings.annotations)}
                                className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                                  videoSettings.annotations ? 'bg-blue-600' : 'bg-gray-300'
                                }`}
                              >
                                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 shadow-sm ${
                                  videoSettings.annotations ? 'translate-x-5' : 'translate-x-0.5'
                                }`}></div>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Ambient Mode */}
                        <div className="hover:bg-gray-100/80 rounded-xl transition-colors duration-200">
                          <div className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-orange-50 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                              </div>
                              <span className="font-medium text-gray-700">Ambient mode</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500">{videoSettings.ambientMode ? 'On' : 'Off'}</span>
                              <button
                                onClick={() => handleSettingsChange('ambientMode', !videoSettings.ambientMode)}
                                className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                                  videoSettings.ambientMode ? 'bg-blue-600' : 'bg-gray-300'
                                }`}
                              >
                                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 shadow-sm ${
                                  videoSettings.ambientMode ? 'translate-x-5' : 'translate-x-0.5'
                                }`}></div>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Fullscreen Button */}
                <button
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.requestFullscreen();
                    }
                  }}
                  className="p-2.5 bg-black/60 backdrop-blur-sm text-white rounded-lg hover:bg-black/75 transition-all duration-200 border border-white/20"
                  title="Fullscreen"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                </button>
              </div>

              {/* Gradient overlay for better aesthetics */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none"></div>
              
              {/* Ambient Mode Effect */}
              {videoSettings.ambientMode && (
                <div className="absolute -inset-8 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl -z-10 opacity-60"></div>
              )}
            </div>

          {/* Video Info */}
          <div className="bg-white rounded-2xl p-8 mb-6 shadow-xl border border-gray-100 backdrop-blur-sm">
            <h1 className="text-2xl lg:text-3xl font-bold mb-4 text-gray-900 leading-tight">{video.title}</h1>
            
            <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
              <div className="flex items-center gap-3 text-gray-600">
                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span className="font-semibold">{formatNumber(video.views)} views</span>
                </div>
                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-semibold">{formatDistanceToNow(video.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center bg-gray-50 rounded-2xl overflow-hidden shadow-md border border-gray-200">
                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-2 px-5 py-3 transition-all duration-200 hover:scale-105 ${
                      liked ? 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-lg' : 'hover:bg-gray-100'
                    }`}
                  >
                    <svg className="w-5 h-5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                    <span className="font-semibold">{formatNumber(video.likesCount)}</span>
                  </button>
                  
                  <div className="w-px h-8 bg-gray-300"></div>
                  
                  <button
                    onClick={handleDislike}
                    className={`flex items-center gap-2 px-5 py-3 transition-all duration-200 hover:scale-105 ${
                      disliked ? 'bg-gradient-to-r from-red-400 to-red-500 text-white shadow-lg' : 'hover:bg-gray-100'
                    }`}
                  >
                    <svg className="w-5 h-5 transform rotate-180" fill={disliked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.60L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                  </button>
                </div>

                <button className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 rounded-2xl transition-all duration-200 hover:scale-105 shadow-md border border-blue-200">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                  <span className="font-semibold text-blue-600">Share</span>
                </button>

                <button className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 rounded-2xl transition-all duration-200 hover:scale-105 shadow-md border border-gray-200">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                  </svg>
                  <span className="font-semibold text-gray-600">Save</span>
                </button>
              </div>
            </div>

            {/* Channel Info */}
            <div className="flex items-center justify-between pt-8 border-t border-gray-200">
              <Link to={`/channel/${video.owner.username}`} className="flex items-center gap-5 hover:bg-gray-50 p-3 rounded-2xl transition-all duration-200 hover:scale-[1.02] group">
                <div className="relative">
                  <img
                    src={video.owner.profilePicture}
                    alt={video.owner.displayName}
                    className="w-16 h-16 rounded-full ring-3 ring-gray-200 group-hover:ring-blue-300 transition-all"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-xl text-gray-900 group-hover:text-blue-600 transition-colors">{video.owner.displayName}</h3>
                  <p className="text-sm text-gray-600 font-medium flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {formatNumber(video.owner.subscribersCount)} subscribers
                  </p>
                </div>
              </Link>

              {currentUser && currentUser._id !== video.owner._id && (
                <button
                  onClick={handleSubscribe}
                  className={`px-8 py-4 rounded-2xl font-bold transition-all duration-200 transform hover:scale-105 shadow-lg ${
                    subscribed
                      ? 'bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 hover:from-gray-300 hover:to-gray-400'
                      : 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-red-500/25'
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

            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Description
                </h3>
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">{video.description || 'No description available.'}</p>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <CommentSection videoId={video._id} />
        </div>

        {/* Related Videos */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 sticky top-6 backdrop-blur-sm">
            <h2 className="text-xl font-bold mb-6 text-gray-900 flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.871 4A17.926 17.926 0 003 12c0 2.874.673 5.59 1.871 8m14.13 0a17.926 17.926 0 001.87-8c0-2.874-.673-5.59-1.87-8M9 9h1.246a1 1 0 01.961.725l1.586 5.55a1 1 0 00.961.725H15m1-7h-.08a2 2 0 00-1.519.698L9.6 15.302A2 2 0 018.08 16H8" />
              </svg>
              Up Next
            </h2>
            <div className="space-y-4">
              {relatedVideos.map((relatedVideo) => (
                <VideoCard key={relatedVideo._id} video={relatedVideo} layout="horizontal" />
              ))}
            </div>
            {relatedVideos.length === 0 && (
              <div className="text-center py-8">
                <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <p className="text-gray-500 text-sm">No related videos found</p>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
