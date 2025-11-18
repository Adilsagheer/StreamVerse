import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchAPI } from '../api/services';
import type { Video } from '../types';
import VideoCard from '../components/VideoCard';

interface SearchFilters {
  sortBy: 'relevance' | 'date' | 'views' | 'rating';
  duration: 'any' | 'short' | 'medium' | 'long';
  uploadDate: 'any' | 'hour' | 'today' | 'week' | 'month' | 'year';
  category: string;
}

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [filters, setFilters] = useState<SearchFilters>({
    sortBy: 'relevance',
    duration: 'any',
    uploadDate: 'any',
    category: 'any'
  });

  useEffect(() => {
    if (query) {
      searchVideos();
    }
  }, [query, filters]);

  const searchVideos = async () => {
    try {
      setLoading(true);
      const searchFilters = {
        sortBy: filters.sortBy === 'date' ? 'upload_date' as const : 
               filters.sortBy === 'views' ? 'view_count' as const : 
               filters.sortBy as 'relevance' | 'rating',
        duration: filters.duration !== 'any' ? filters.duration as 'short' | 'medium' | 'long' : undefined,
        uploadDate: filters.uploadDate !== 'any' ? filters.uploadDate as 'hour' | 'today' | 'week' | 'month' | 'year' : undefined,
        category: filters.category !== 'any' ? filters.category : undefined
      };
      
      const videos = await searchAPI.searchVideos(query, searchFilters);
      setVideos(videos);
      setTotalResults(videos.length);
    } catch (error) {
      console.error('Error searching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      sortBy: 'relevance',
      duration: 'any',
      uploadDate: 'any',
      category: 'any'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Search Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Search results for "{query}"
            </h1>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
              Filters
            </button>
          </div>
          
          {!loading && (
            <p className="text-gray-600">
              About {totalResults.toLocaleString()} results
            </p>
          )}
        </div>

        {/* Search Filters */}
        {showFilters && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Search filters</h3>
              <button
                onClick={clearFilters}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear all
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort by</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => updateFilter('sortBy', e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="relevance">Relevance</option>
                  <option value="date">Upload date</option>
                  <option value="views">View count</option>
                  <option value="rating">Rating</option>
                </select>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <select
                  value={filters.duration}
                  onChange={(e) => updateFilter('duration', e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="any">Any duration</option>
                  <option value="short">Under 4 minutes</option>
                  <option value="medium">4-20 minutes</option>
                  <option value="long">Over 20 minutes</option>
                </select>
              </div>

              {/* Upload Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload date</label>
                <select
                  value={filters.uploadDate}
                  onChange={(e) => updateFilter('uploadDate', e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="any">Any time</option>
                  <option value="hour">Last hour</option>
                  <option value="today">Today</option>
                  <option value="week">This week</option>
                  <option value="month">This month</option>
                  <option value="year">This year</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => updateFilter('category', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="any">Any category</option>
                  <option value="gaming">Gaming</option>
                  <option value="music">Music</option>
                  <option value="sports">Sports</option>
                  <option value="news">News</option>
                  <option value="education">Education</option>
                  <option value="entertainment">Entertainment</option>
                  <option value="technology">Technology</option>
                  <option value="vlogs">Vlogs</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Search Results */}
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
          <p className="text-gray-500 text-lg mb-4">No videos found for "{query}"</p>
          <Link to="/" className="text-blue-600 hover:underline">
            Go back to home
          </Link>
        </div>
      )}
      </div>
    </div>
  );
};

export default Search;
