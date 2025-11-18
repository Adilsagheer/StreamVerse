import api from './axios';
import type { Video, Playlist } from '../types';

// Watch Later API
export const watchLaterAPI = {
  getWatchLater: async (): Promise<Video[]> => {
    const response = await api.get('/watchlater');
    return response.data;
  },

  addToWatchLater: async (videoId: string): Promise<void> => {
    await api.post('/watchlater', { videoId });
  },

  removeFromWatchLater: async (videoId: string): Promise<void> => {
    await api.delete(`/watchlater/${videoId}`);
  },

  clearWatchLater: async (): Promise<void> => {
    await api.delete('/watchlater');
  }
};

// Playlists API
export const playlistsAPI = {
  getPlaylists: async (): Promise<Playlist[]> => {
    const response = await api.get('/playlists');
    return response.data;
  },

  getPlaylist: async (id: string): Promise<Playlist> => {
    const response = await api.get(`/playlists/${id}`);
    return response.data;
  },

  createPlaylist: async (data: {
    name: string;
    description?: string;
    isPublic?: boolean;
  }): Promise<Playlist> => {
    const response = await api.post('/playlists', data);
    return response.data;
  },

  updatePlaylist: async (id: string, data: {
    name?: string;
    description?: string;
    isPublic?: boolean;
  }): Promise<Playlist> => {
    const response = await api.put(`/playlists/${id}`, data);
    return response.data;
  },

  deletePlaylist: async (id: string): Promise<void> => {
    await api.delete(`/playlists/${id}`);
  },

  addVideoToPlaylist: async (playlistId: string, videoId: string): Promise<void> => {
    await api.post(`/playlists/${playlistId}/videos`, { videoId });
  },

  removeVideoFromPlaylist: async (playlistId: string, videoId: string): Promise<void> => {
    await api.delete(`/playlists/${playlistId}/videos/${videoId}`);
  }
};

// Search API
export const searchAPI = {
  searchVideos: async (query: string, filters?: {
    sortBy?: 'relevance' | 'upload_date' | 'view_count' | 'rating';
    duration?: 'short' | 'medium' | 'long';
    uploadDate?: 'hour' | 'today' | 'week' | 'month' | 'year';
    category?: string;
  }): Promise<Video[]> => {
    const params = new URLSearchParams();
    params.append('q', query);
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
    }

    const response = await api.get(`/videos/search?${params}`);
    return response.data;
  },

  getSearchSuggestions: async (query: string): Promise<string[]> => {
    const response = await api.get(`/videos/suggestions?q=${encodeURIComponent(query)}`);
    return response.data;
  }
};

// User API extensions
export const userAPI = {
  toggleVerification: async (userId: string): Promise<void> => {
    await api.post(`/users/${userId}/verify`);
  },

  getSubscriptions: async (): Promise<any[]> => {
    const response = await api.get('/subscriptions');
    return response.data;
  }
};
