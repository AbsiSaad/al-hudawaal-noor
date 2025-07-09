import React from 'react';
import { BarChart3, TrendingUp, Clock, Users, Volume2, FileText, Star, AlertTriangle } from 'lucide-react';
import { useTapes } from '../hooks/useTapes';

interface AnalyticsData {
  totalTapes: number;
  averageDuration: string;
  categoryStats: { category: string; count: number; percentage: number }[];
  qualityStats: { quality: string; count: number; percentage: number }[];
  noiseStats: { type: string; count: number; percentage: number }[];
  ratingStats: { rating: number; count: number; percentage: number }[];
  recentActivity: number;
}

export const Dashboard: React.FC = () => {
  const { tapes, loading } = useTapes();

  const calculateAnalytics = (): AnalyticsData => {
    if (!tapes.length) {
      return {
        totalTapes: 0,
        averageDuration: '0:00',
        categoryStats: [],
        qualityStats: [],
        noiseStats: [],
        ratingStats: [],
        recentActivity: 0
      };
    }

    // Calculate category distribution
    const categoryCount = tapes.reduce((acc, tape) => {
      acc[tape.category] = (acc[tape.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const categoryStats = Object.entries(categoryCount).map(([category, count]) => ({
      category,
      count,
      percentage: Math.round((count / tapes.length) * 100)
    }));

    // Calculate quality distribution
    const qualityCount = tapes.reduce((acc, tape) => {
      acc[tape.audio_quality] = (acc[tape.audio_quality] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const qualityStats = Object.entries(qualityCount).map(([quality, count]) => ({
      quality,
      count,
      percentage: Math.round((count / tapes.length) * 100)
    }));

    // Calculate noise type distribution
    const noiseCount = tapes.reduce((acc, tape) => {
      const noiseType = tape.noise_type || 'None';
      acc[noiseType] = (acc[noiseType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const noiseStats = Object.entries(noiseCount).map(([type, count]) => ({
      type,
      count,
      percentage: Math.round((count / tapes.length) * 100)
    }));

    // Calculate rating distribution
    const ratingCount = tapes.reduce((acc, tape) => {
      const rating = tape.material_rating || 0;
      acc[rating] = (acc[rating] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const ratingStats = Object.entries(ratingCount).map(([rating, count]) => ({
      rating: parseInt(rating),
      count,
      percentage: Math.round((count / tapes.length) * 100)
    }));

    // Calculate average duration (simplified - assuming duration is in MM:SS format)
    const totalMinutes = tapes.reduce((acc, tape) => {
      const [minutes, seconds] = tape.duration.split(':').map(Number);
      return acc + minutes + (seconds / 60);
    }, 0);

    const avgMinutes = Math.floor(totalMinutes / tapes.length);
    const avgSeconds = Math.round(((totalMinutes / tapes.length) - avgMinutes) * 60);
    const averageDuration = `${avgMinutes}:${avgSeconds.toString().padStart(2, '0')}`;

    // Calculate recent activity (tapes created in last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentActivity = tapes.filter(tape => 
      new Date(tape.created_at) > weekAgo
    ).length;

    return {
      totalTapes: tapes.length,
      averageDuration,
      categoryStats,
      qualityStats,
      noiseStats,
      ratingStats,
      recentActivity
    };
  };

  const analytics = calculateAnalytics();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-64 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="h-4 bg-slate-200 rounded w-24 mb-4"></div>
                  <div className="h-8 bg-slate-200 rounded w-16"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Dashboard</h1>
          <p className="text-slate-600">Overview of your tape collection and analytics</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Total Tapes</p>
                <p className="text-2xl font-bold text-slate-800">{analytics.totalTapes}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Avg Duration</p>
                <p className="text-2xl font-bold text-slate-800">{analytics.averageDuration}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Recent Activity</p>
                <p className="text-2xl font-bold text-slate-800">{analytics.recentActivity}</p>
                <p className="text-xs text-slate-500">Last 7 days</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Categories</p>
                <p className="text-2xl font-bold text-slate-800">{analytics.categoryStats.length}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Category Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center mb-6">
              <BarChart3 className="w-5 h-5 text-blue-600 mr-2" />
              <h2 className="text-lg font-semibold text-slate-800">Category Distribution</h2>
            </div>
            <div className="space-y-4">
              {analytics.categoryStats.map(({ category, count, percentage }) => (
                <div key={category} className="animate-fade-in-up">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">{category}</span>
                    <span className="text-sm text-slate-600 font-medium">
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-blue-500 h-3 rounded-full transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audio Quality Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center mb-6">
              <Volume2 className="w-5 h-5 text-green-600 mr-2" />
              <h2 className="text-lg font-semibold text-slate-800">Audio Quality</h2>
            </div>
            <div className="space-y-4">
              {analytics.qualityStats.map(({ quality, count, percentage }) => (
                <div key={quality} className="animate-fade-in-up">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">{quality}</span>
                    <span className="text-sm text-slate-600 font-medium">
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-green-500 h-3 rounded-full transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Material Rating Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center mb-6">
              <Star className="w-5 h-5 text-yellow-600 mr-2" />
              <h2 className="text-lg font-semibold text-slate-800">Material Ratings</h2>
            </div>
            <div className="space-y-4">
              {analytics.ratingStats
                .sort((a, b) => b.rating - a.rating)
                .map(({ rating, count, percentage }) => (
                <div key={rating} className="animate-fade-in-up">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-slate-700 mr-2">{rating}</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < rating ? 'text-yellow-400 fill-current' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-slate-600 font-medium">
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-yellow-500 h-3 rounded-full transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Noise Type Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center mb-6">
              <AlertTriangle className="w-5 h-5 text-orange-600 mr-2" />
              <h2 className="text-lg font-semibold text-slate-800">Noise Types</h2>
            </div>
            <div className="space-y-4">
              {analytics.noiseStats.map(({ type, count, percentage }) => (
                <div key={type} className="animate-fade-in-up">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">{type}</span>
                    <span className="text-sm text-slate-600 font-medium">
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-orange-500 h-3 rounded-full transition-all duration-1000"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};