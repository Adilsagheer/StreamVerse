import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import type { VideoCategory } from '../types';

interface SidebarProps {
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}

const categories: (VideoCategory | 'All')[] = [
  'All',
  'Gaming',
  'Music',
  'Sports',
  'News',
  'Education',
  'Entertainment',
  'Technology',
  'Vlogs',
  'Other',
];

const Sidebar = ({ selectedCategory = 'All', onSelectCategory }: SidebarProps) => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  const isActive = (path: string) => location.pathname === path;

  // Fetch user's subscriptions
  useEffect(() => {
    const fetchSubscriptions = async () => {
      if (currentUser) {
        try {
          const response = await api.get('/api/subscriptions');
          setSubscriptions(response.data);
        } catch (error) {
          console.error('Error fetching subscriptions:', error);
        }
      }
    };
    fetchSubscriptions();
  }, [currentUser]);

  if (isCollapsed) {
    return (
      <aside className="w-16 bg-white h-screen sticky top-0 overflow-y-auto border-r border-gray-200">
        <nav className="p-2">
          <button
            onClick={() => setIsCollapsed(false)}
            className="p-3 hover:bg-gray-100 rounded-lg w-full flex justify-center mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          {/* Collapsed navigation icons */}
          <div className="space-y-1">
            <Link to="/" className="block p-3 hover:bg-gray-100 rounded-lg" title="Home">
              <svg className="w-5 h-5 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </Link>
            <Link to="/shorts" className="block p-3 hover:bg-gray-100 rounded-lg" title="Shorts">
              <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m0 0v14a2 2 0 01-2 2H9a2 2 0 01-2-2V4z" />
              </svg>
            </Link>
            {currentUser && (
              <>
                <Link to="/subscriptions" className="block p-3 hover:bg-gray-100 rounded-lg" title="Subscriptions">
                  <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </Link>
                <Link to="/library" className="block p-3 hover:bg-gray-100 rounded-lg" title="Library">
                  <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </Link>
              </>
            )}
          </div>
        </nav>
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-white h-screen sticky top-0 overflow-y-auto border-r border-gray-200">
      <nav className="p-3">
        {/* Collapse Button */}
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-2 hover:bg-gray-100 rounded-lg mb-4 flex items-center gap-2 text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span className="text-sm">Menu</span>
        </button>

        {/* Main Navigation */}
        <div className="mb-6">
          <Link
            to="/"
            className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
              isActive('/') ? 'bg-gray-100 font-semibold' : ''
            }`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span>Home</span>
          </Link>

          <Link
            to="/shorts"
            className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
              isActive('/shorts') ? 'bg-gray-100 font-semibold' : ''
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <span>Shorts</span>
          </Link>

          <Link
            to="/trending"
            className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
              isActive('/trending') ? 'bg-gray-100 font-semibold' : ''
            }`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
            </svg>
            <span>Trending</span>
          </Link>

          <Link
            to="/shorts"
            className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
              isActive('/shorts') ? 'bg-red-50 text-red-600 font-semibold' : ''
            }`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
            </svg>
            <span>Shorts</span>
          </Link>

          {currentUser && (
            <Link
              to="/subscriptions"
              className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
                isActive('/subscriptions') ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
              </svg>
              <span>Subscriptions</span>
            </Link>
          )}
        </div>

        {/* User Library Section */}
        {currentUser && (
          <div className="mb-6 pt-6 border-t border-gray-200">
            <h3 className="px-4 mb-2 text-sm font-semibold text-gray-600 uppercase">Library</h3>
            
            <Link
              to={`/channel/${currentUser.username}`}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
                isActive(`/channel/${currentUser.username}`) ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
              </svg>
              <span>Your Channel</span>
            </Link>

            <Link
              to="/history"
              className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
                isActive('/history') ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              <span>History</span>
            </Link>

            <Link
              to="/watch-later"
              className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
                isActive('/watch-later') ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Watch later</span>
            </Link>

            <Link
              to="/liked-videos"
              className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
                isActive('/liked-videos') ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
              </svg>
              <span>Liked videos</span>
            </Link>

            <Link
              to="/playlists"
              className={`flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
                isActive('/playlists') ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span>Playlists</span>
            </Link>
          </div>
        )}

        {/* Subscriptions Section */}
        {currentUser && subscriptions.length > 0 && (
          <div className="mb-6 pt-6 border-t border-gray-200">
            <h3 className="px-4 mb-2 text-sm font-semibold text-gray-600 uppercase">Subscriptions</h3>
            {subscriptions.slice(0, 6).map((channel) => (
              <Link
                key={channel._id}
                to={`/channel/${channel.username}`}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100 transition"
              >
                <img
                  src={channel.profilePicture}
                  alt={channel.displayName}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-sm truncate">{channel.displayName}</span>
                {/* Online indicator for active channels */}
                <div className="w-2 h-2 bg-red-500 rounded-full ml-auto animate-pulse"></div>
              </Link>
            ))}
            {subscriptions.length > 6 && (
              <Link
                to="/subscriptions"
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100 transition text-blue-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                <span className="text-sm">Show {subscriptions.length - 6} more</span>
              </Link>
            )}
          </div>
        )}

        {/* Explore Section */}
        <div className="mb-6 pt-6 border-t border-gray-200">
          <h3 className="px-4 mb-2 text-sm font-semibold text-gray-600 uppercase">Explore</h3>
          
          <Link
            to="/explore/music"
            className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition"
          >
            <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
            </svg>
            <span>Music</span>
          </Link>

          <Link
            to="/explore/gaming"
            className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition"
          >
            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 000-1.788l-4.764-2.382a1 1 0 00-.894 0L4.789 4.488a1 1 0 000 1.788l4.764 2.382a1 1 0 00.894 0l4.764-2.382zM4.447 8.342A1 1 0 003 9.236V15a1 1 0 00.553.894l4 2A1 1 0 009 17v-5.764a1 1 0 00-.553-.894l-4-2z" />
            </svg>
            <span>Gaming</span>
          </Link>

          <Link
            to="/explore/sports"
            className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition"
          >
            <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
            </svg>
            <span>Sports</span>
          </Link>

          <Link
            to="/explore/news"
            className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition"
          >
            <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M2 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 002 2H4a2 2 0 01-2-2V5zm3 1h6v4H5V6zm6 6H5v2h6v-2z" clipRule="evenodd" />
              <path d="M15 7h1a2 2 0 012 2v5.5a1.5 1.5 0 01-3 0V7z" />
            </svg>
            <span>News</span>
          </Link>
        </div>

        {/* Categories */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="px-4 mb-2 text-sm font-semibold text-gray-600 uppercase">Categories</h3>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onSelectCategory?.(category)}
              className={`w-full text-left flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition ${
                selectedCategory === category ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <span>{getCategoryIcon(category)}</span>
              <span>{category}</span>
            </button>
          ))}
        </div>
      </nav>
    </aside>
  );
};

const getCategoryIcon = (category: string): React.ReactElement => {
  const icons: Record<string, React.ReactElement> = {
    All: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
    Gaming: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 000-1.788l-4.764-2.382a1 1 0 00-.894 0L4.789 4.488a1 1 0 000 1.788l4.764 2.382a1 1 0 00.894 0l4.764-2.382zM4.447 8.342A1 1 0 003 9.236V15a1 1 0 00.553.894l4 2A1 1 0 009 17v-5.764a1 1 0 00-.553-.894l-4-2z" /></svg>,
    Music: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" /></svg>,
  };
  return icons[category] || icons.All;
};

export default Sidebar;
