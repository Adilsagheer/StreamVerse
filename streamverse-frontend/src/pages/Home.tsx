import { useState, useEffect } from 'react';
import api from '../api/axios';
import type { Video } from '../types';
import VideoCard from '../components/VideoCard';
import Sidebar from '../components/Sidebar';

const Home = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('All');

  useEffect(() => {
    fetchVideos();
  }, [category]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const params = category !== 'All' ? { category } : {};
      const response = await api.get('/videos', { params });
      setVideos(response.data.videos);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex bg-gradient-to-br from-gray-50 via-white to-gray-100 min-h-screen">
      <Sidebar selectedCategory={category} onSelectCategory={setCategory} />
      
      <main className="flex-1 p-4 lg:p-8">
        {/* Header Section */}
        <div className="mb-10">
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
            <h1 className="text-4xl lg:text-5xl font-bold mb-3">
              {category === 'All' ? 'Recommended for you' : category}
            </h1>
          </div>
          <p className="text-gray-600 text-lg flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {category === 'All' 
              ? 'Discover trending videos from creators you love' 
              : `Explore the best ${category.toLowerCase()} content`
            }
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex gap-3 mb-10 overflow-x-auto pb-2">
          {['All', 'Gaming', 'Music', 'Sports', 'News', 'Education', 'Entertainment', 'Technology'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-6 py-3 rounded-2xl font-semibold whitespace-nowrap transition-all duration-200 transform hover:scale-105 shadow-sm ${
                category === cat
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 hover:border-blue-300 hover:shadow-md'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-2xl p-4 shadow-lg">
                <div className="bg-gradient-to-r from-gray-200 to-gray-300 aspect-video rounded-2xl mb-4"></div>
                <div className="h-5 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg mb-3"></div>
                <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-2/3 mb-2"></div>
                <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8 auto-rows-max">
            {videos.map((video, index) => (
              <div 
                key={video._id}
                className="animate-fade-in"
                style={{
                  animationDelay: `${index * 0.1}s`,
                  animationFillMode: 'both'
                }}
              >
                <VideoCard video={video} />
              </div>
            ))}
          </div>
        )}

        {!loading && videos.length === 0 && (
          <div className="text-center py-32">  
            <div className="mb-8 relative">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="absolute top-4 right-1/2 transform translate-x-12 w-8 h-8 bg-yellow-200 rounded-full animate-bounce"></div>
              <div className="absolute bottom-4 left-1/2 transform -translate-x-12 w-6 h-6 bg-pink-200 rounded-full animate-pulse"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No videos found</h3>
            <p className="text-gray-500 text-lg max-w-md mx-auto">Try selecting a different category or check back later for new content. Our creators are always uploading amazing videos!</p>
            <button
              onClick={() => setCategory('All')}
              className="mt-6 px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              Explore All Videos
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
