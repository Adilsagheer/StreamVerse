import { Link } from 'react-router-dom';
import { useState, useRef } from 'react';
import type { Video } from '../types';
import { formatDistanceToNow } from '../utils/dateUtils';
import { formatNumber } from '../utils/numberUtils';
import { useAuth } from '../contexts/AuthContext';
import { watchLaterAPI, playlistsAPI } from '../api/services';

interface VideoCardProps {
  video: Video;
  layout?: 'vertical' | 'horizontal';
}

const VideoCard = ({ video, layout = 'vertical' }: VideoCardProps) => {
  const { currentUser } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [watchLater, setWatchLater] = useState(false);
  const [previewTimeout, setPreviewTimeout] = useState<number | null>(null);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  // Handle three-dot menu actions
  const handleWatchLater = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (watchLater) {
        await watchLaterAPI.removeFromWatchLater(video._id);
      } else {
        await watchLaterAPI.addToWatchLater(video._id);
      }
      setWatchLater(!watchLater);
    } catch (error) {
      console.error('Error updating watch later:', error);
    }
  };

  const handleNotInterested = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Hide the video card with animation
    // Implement not interested functionality
    console.log('Not interested in:', video.title);
  };

  // Video preview on hover
  const handleMouseEnter = () => {
    const timeout = setTimeout(() => {
      setIsHovering(true);
    }, 1000); // Start preview after 1 second hover
    setPreviewTimeout(timeout);
  };

  const handleMouseLeave = () => {
    if (previewTimeout) {
      clearTimeout(previewTimeout);
    }
    setIsHovering(false);
    setPreviewTimeout(null);
  };

  if (layout === 'horizontal') {
    return (
      <div className="group bg-white rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200 border border-gray-100/50 relative"
           onMouseEnter={handleMouseEnter}
           onMouseLeave={handleMouseLeave}>
        <Link to={`/watch/${video._id}`} className="flex gap-3 p-3">
          <div className="relative flex-shrink-0">
            <div className="w-40 aspect-video rounded-lg overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
              {/* Video preview would go here when available */}
              {false ? (
                <video
                  autoPlay
                  muted
                  loop
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              )}
              
              {/* Duration Badge */}
              {video.duration > 0 && (
                <div className="absolute bottom-1.5 right-1.5 bg-black/85 backdrop-blur-sm text-white text-xs px-2 py-0.5 rounded font-semibold">
                  {formatDuration(video.duration)}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex-1 min-w-0 py-1">
            <h3 className="font-semibold text-sm line-clamp-2 mb-1 text-gray-900 group-hover:text-blue-600 transition-colors duration-200 leading-5">
              {video.title}
            </h3>
            
            <p className="text-xs text-gray-600 hover:text-gray-800 transition-colors mb-1 flex items-center">
              <span>{video.owner.displayName}</span>
              {video.owner.isVerified && (
                <svg className="w-3 h-3 text-blue-500 ml-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745A3.066 3.066 0 016.267 3.455zm-2.756 6.072a1 1 0 011.398.3l.462.693a1 1 0 01.3 1.398l-.693.462a1 1 0 00-.3 1.398l.693.462a1 1 0 010 1.692l-.693.462a1 1 0 00-.3 1.398l.693.462a1 1 0 00.3 1.398l.693.462a1 1 0 001.398-.3l.462-.693a1 1 0 011.398-.3l.462.693a1 1 0 001.398.3l.462-.693a1 1 0 011.398.3l.462.693a1 1 0 001.398-.3l.462-.693a1 1 0 01.3-1.398l.693-.462a1 1 0 00.3-1.398l-.693-.462a1 1 0 01-.3-1.398l.693-.462a1 1 0 00.3-1.398l-.693-.462a1 1 0 010-1.692l.693-.462a1 1 0 00.3-1.398l-.693-.462a1 1 0 00-.3-1.398l-.693-.462a1 1 0 00-1.398.3l-.462.693a1 1 0 01-1.398.3l-.462-.693a1 1 0 00-1.398-.3l-.462.693a1 1 0 01-1.398-.3l-.462-.693a1 1 0 00-1.398.3l-.462.693a1 1 0 01-.3 1.398l-.693.462z" clipRule="evenodd" />
                  <path fillRule="evenodd" d="M13 7a1 1 0 100-2 1 1 0 000 2zm-3 3a1 1 0 100-2 1 1 0 000 2zm-3 3a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
              )}
            </p>

            <div className="flex items-center gap-1 text-xs text-gray-500">
              <span>{formatNumber(video.views)} views</span>
              <span>•</span>
              <span>{formatDistanceToNow(video.createdAt)}</span>
            </div>
          </div>
        </Link>

        {/* Three-dot menu for horizontal cards */}
        {currentUser && (
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1.5 bg-black/70 text-white rounded-full hover:bg-black/80 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
              </button>

              {showMenu && (
                <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                  <button
                    onClick={handleWatchLater}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-3"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {watchLater ? 'Remove from Watch later' : 'Save to Watch later'}
                  </button>
                  <button
                    onClick={handleNotInterested}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-3"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                    </svg>
                    Not interested
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200 border border-gray-100/50 relative"
         onMouseEnter={handleMouseEnter}
         onMouseLeave={handleMouseLeave}>
      {/* Thumbnail Section */}
      <Link to={`/watch/${video._id}`} className="relative block overflow-hidden">
        <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          
          {/* Duration Badge */}
          {video.duration > 0 && (
            <div className="absolute bottom-2 right-2 bg-black/85 backdrop-blur-sm text-white text-xs px-2 py-0.5 rounded font-semibold">
              {formatDuration(video.duration)}
            </div>
          )}

          {/* Watch Later Quick Action */}
          {currentUser && (
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button
                onClick={handleWatchLater}
                className={`p-1.5 rounded-full transition-colors ${
                  watchLater 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-black/70 text-white hover:bg-black/80'
                }`}
                title={watchLater ? 'Remove from Watch later' : 'Watch later'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </Link>

      {/* Content Section */}
      <div className="p-3">
        <div className="flex gap-3">
          {/* Avatar */}
          <Link to={`/channel/${video.owner.username}`} className="flex-shrink-0">
            <img
              src={video.owner.profilePicture}
              alt={video.owner.displayName}
              className="w-9 h-9 rounded-full"
            />
          </Link>

          {/* Video Info */}
          <div className="flex-1 min-w-0">
            <Link to={`/watch/${video._id}`}>
              <h3 className="font-medium text-sm line-clamp-2 mb-1 text-gray-900 group-hover:text-blue-600 transition-colors duration-200 leading-5">
                {video.title}
              </h3>
            </Link>
            
            <Link 
              to={`/channel/${video.owner.username}`}
              className="text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200 flex items-center mb-1"
            >
              <span>{video.owner.displayName}</span>
              {video.owner.isVerified && (
                <svg className="w-3 h-3 text-blue-500 ml-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745A3.066 3.066 0 016.267 3.455z" clipRule="evenodd" />
                </svg>
              )}
            </Link>

            <div className="flex items-center gap-1 text-sm text-gray-500">
              <span>{formatNumber(video.views)} views</span>
              <span>•</span>
              <span>{formatDistanceToNow(video.createdAt)}</span>
            </div>
          </div>

          {/* Three-dot menu */}
          {currentUser && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1 opacity-0 group-hover:opacity-100 text-gray-600 hover:text-gray-800 transition-all duration-200"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
              </button>

              {showMenu && (
                <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                  <button
                    onClick={handleWatchLater}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-3"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {watchLater ? 'Remove from Watch later' : 'Save to Watch later'}
                  </button>
                  <button
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      try {
                        const userPlaylists = await playlistsAPI.getPlaylists();
                        setPlaylists(userPlaylists);
                        setShowPlaylistModal(true);
                        setShowMenu(false);
                      } catch (error) {
                        console.error('Error loading playlists:', error);
                      }
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-3"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add to playlist
                  </button>
                  <button
                    onClick={handleNotInterested}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-3"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                    </svg>
                    Not interested
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Playlist Modal */}
      {showPlaylistModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add to playlist</h3>
              <button
                onClick={() => setShowPlaylistModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-2">
              {playlists.map((playlist: any) => (
                <button
                  key={playlist._id}
                  onClick={async () => {
                    try {
                      await playlistsAPI.addVideoToPlaylist(playlist._id, video._id);
                      setShowPlaylistModal(false);
                      // Show success message
                    } catch (error) {
                      console.error('Error adding to playlist:', error);
                    }
                  }}
                  className="w-full text-left p-3 hover:bg-gray-100 rounded flex items-center gap-3"
                >
                  <div className="w-12 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex-shrink-0"></div>
                  <div>
                    <div className="font-medium">{playlist.name}</div>
                    <div className="text-sm text-gray-500">{playlist.videos.length} videos</div>
                  </div>
                </button>
              ))}
              
              {playlists.length === 0 && (
                <div className="text-center text-gray-500 py-4">
                  No playlists found. Create one first!
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

export default VideoCard;
