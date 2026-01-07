import { useState, useEffect } from 'react';
import axios from 'axios';
import { Lightbulb, AlertCircle, CheckCircle, TrendingUp, Droplets, Sprout, Shield } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API}/recommendations`);
      setRecommendations(res.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-mono text-cyan-400 text-sm uppercase tracking-widest">Generating Insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-[#050505]" data-testid="recommendations-page">
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-['Orbitron'] text-4xl font-bold tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400 mb-2">
            AI INTELLIGENCE
          </h1>
          <p className="font-mono text-xs text-cyan-500/80 uppercase tracking-[0.2em]">
            Smart Decision Support System
          </p>
        </div>

        {/* Info Banner */}
        <div className="bg-cyan-500/10 border border-cyan-500/30 p-4 mb-8 relative">
          <div className="corner-brackets"></div>
          <div className="flex items-start space-x-3">
            <Lightbulb className="w-5 h-5 text-cyan-400 mt-1" />
            <div>
              <h3 className="font-['Rajdhani'] text-lg font-semibold text-cyan-100 mb-1">How It Works</h3>
              <p className="font-mono text-sm text-cyan-400/80 leading-relaxed">
                Our AI engine analyzes real-time sensor data, drone imagery, and terrain characteristics to generate
                actionable recommendations. Each insight is triggered by specific data thresholds optimized for hilly
                region agriculture.
              </p>
            </div>
          </div>
        </div>

        {/* Recommendations Feed */}
        <div className="space-y-4">
          {recommendations.length === 0 ? (
            <div className="bg-[#0A0A0F]/80 border border-white/5 p-8 text-center">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <p className="font-mono text-green-400 text-lg">All systems optimal</p>
              <p className="font-mono text-cyan-500/60 text-sm mt-2">No critical actions required at this time</p>
            </div>
          ) : (
            recommendations.map((rec, idx) => (
              <RecommendationCard key={idx} recommendation={rec} index={idx} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const RecommendationCard = ({ recommendation, index }) => {
  const priorityConfig = {
    critical: {
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/50',
      icon: AlertCircle,
      label: 'CRITICAL',
      pulse: true
    },
    high: {
      color: 'text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/50',
      icon: AlertCircle,
      label: 'HIGH PRIORITY',
      pulse: false
    },
    medium: {
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/50',
      icon: TrendingUp,
      label: 'MEDIUM',
      pulse: false
    },
    low: {
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/50',
      icon: Lightbulb,
      label: 'ADVISORY',
      pulse: false
    }
  };

  const typeIcons = {
    irrigation: Droplets,
    fertilizer: Sprout,
    erosion_control: Shield,
    harvest: TrendingUp
  };

  const config = priorityConfig[recommendation.priority] || priorityConfig.low;
  const PriorityIcon = config.icon;
  const TypeIcon = typeIcons[recommendation.recommendation_type] || Lightbulb;

  return (
    <div 
      className={`border ${config.border} ${config.bg} backdrop-blur-md p-6 relative fade-in hover:${config.border.replace('/50', '/70')} transition-all`}
      style={{ animationDelay: `${index * 100}ms` }}
      data-testid={`recommendation-${index}`}
    >
      <div className="corner-brackets"></div>
      {config.pulse && <div className="scanline-overlay"></div>}
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-4">
            <div className={`p-3 border ${config.border} ${config.bg} ${config.pulse ? 'animate-pulse' : ''}`}>
              <TypeIcon className={`w-6 h-6 ${config.color}`} />
            </div>
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h3 className={`font-['Rajdhani'] text-xl font-semibold tracking-wider uppercase ${config.color}`}>
                  {recommendation.plot_id}
                </h3>
                <span className={`font-mono text-xs uppercase tracking-widest ${config.color} opacity-70`}>
                  {recommendation.recommendation_type.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`font-mono text-xs uppercase tracking-widest ${config.color} ${config.bg} border ${config.border} px-2 py-1`}>
                  {config.label}
                </span>
                <span className="font-mono text-xs text-cyan-500/60">
                  Confidence: <span className="text-green-400 font-bold">{recommendation.confidence.toFixed(1)}%</span>
                </span>
              </div>
            </div>
          </div>
          <PriorityIcon className={`w-5 h-5 ${config.color} ${config.pulse ? 'animate-pulse' : ''}`} />
        </div>

        {/* Message */}
        <div className="bg-black/30 border border-white/5 p-4 mb-4">
          <p className="font-mono text-sm text-gray-300 leading-relaxed">
            {recommendation.message}
          </p>
        </div>

        {/* Triggered By Data */}
        <div>
          <div className="font-mono text-xs text-cyan-500/60 uppercase tracking-wider mb-2">Triggered By:</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(recommendation.triggered_by).map(([key, value]) => (
              <div key={key} className="bg-black/40 border border-white/5 px-3 py-1">
                <span className="font-mono text-xs text-cyan-400">{key.replace('_', ' ')}: </span>
                <span className="font-mono text-xs text-green-400 font-bold">
                  {typeof value === 'number' ? value.toFixed(2) : value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Timestamp */}
        <div className="mt-4 flex items-center justify-between">
          <div className="font-mono text-xs text-cyan-500/40">
            Generated: {new Date(recommendation.timestamp).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Recommendations;
