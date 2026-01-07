import { useState, useEffect } from 'react';
import axios from 'axios';
import { Mountain, AlertTriangle, TrendingUp, Tractor, Radio } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TerrainView = () => {
  const [terrainData, setTerrainData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API}/terrain/analysis`);
      setTerrainData(res.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching terrain data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-mono text-cyan-400 text-sm uppercase tracking-widest">Analyzing Terrain...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-[#050505]" data-testid="terrain-view">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-['Orbitron'] text-4xl font-bold tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400 mb-2">
            TERRAIN MAPPING
          </h1>
          <p className="font-mono text-xs text-cyan-500/80 uppercase tracking-[0.2em]">
            Slope Analysis & Risk Assessment
          </p>
        </div>

        {/* Terrain Overview Map */}
        <div className="mb-8">
          <TerrainHeatmap terrainData={terrainData} />
        </div>

        {/* Plot Analysis Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {terrainData.map((terrain, idx) => (
            <TerrainCard key={terrain.plot_id} terrain={terrain} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
};

const TerrainHeatmap = ({ terrainData }) => {
  return (
    <div className="bg-[#0A0A0F]/80 border border-white/5 relative p-6">
      <div className="corner-brackets"></div>
      <div className="scanline-overlay"></div>
      
      <h3 className="font-['Rajdhani'] text-xl font-semibold tracking-wider uppercase text-cyan-100 mb-6">
        REGIONAL OVERVIEW
      </h3>
      
      {/* Simulated Heatmap Grid */}
      <div className="grid grid-cols-2 gap-4">
        {terrainData.map((terrain) => {
          const riskColor = 
            terrain.erosion_risk === 'critical' ? 'bg-red-500/30 border-red-500/50' :
            terrain.erosion_risk === 'high' ? 'bg-orange-500/30 border-orange-500/50' :
            terrain.erosion_risk === 'medium' ? 'bg-amber-500/30 border-amber-500/50' :
            'bg-green-500/30 border-green-500/50';
          
          return (
            <div 
              key={terrain.plot_id}
              className={`aspect-square border ${riskColor} p-4 relative group hover:scale-105 transition-transform cursor-pointer`}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <Mountain className="w-12 h-12 text-white/20" />
              </div>
              <div className="relative z-10">
                <div className="font-['Rajdhani'] text-lg font-bold text-white mb-1">{terrain.plot_id}</div>
                <div className="font-mono text-xs text-white/70 uppercase">{terrain.slope_angle.toFixed(1)}°</div>
                <div className="absolute bottom-0 right-0 font-mono text-xs uppercase text-white/90">
                  {terrain.erosion_risk}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 flex items-center justify-center space-x-6">
        <LegendItem color="bg-green-500" label="Low Risk" />
        <LegendItem color="bg-amber-500" label="Medium" />
        <LegendItem color="bg-orange-500" label="High" />
        <LegendItem color="bg-red-500" label="Critical" />
      </div>
    </div>
  );
};

const LegendItem = ({ color, label }) => (
  <div className="flex items-center space-x-2">
    <div className={`w-3 h-3 ${color}`}></div>
    <span className="font-mono text-xs text-cyan-400">{label}</span>
  </div>
);

const TerrainCard = ({ terrain, index }) => {
  const riskLevel = 
    terrain.erosion_risk === 'critical' ? { level: 'CRITICAL', color: 'text-red-400', border: 'border-red-500/50', bg: 'bg-red-500/10' } :
    terrain.erosion_risk === 'high' ? { level: 'HIGH', color: 'text-orange-400', border: 'border-orange-500/50', bg: 'bg-orange-500/10' } :
    terrain.erosion_risk === 'medium' ? { level: 'MEDIUM', color: 'text-amber-400', border: 'border-amber-500/50', bg: 'bg-amber-500/10' } :
    { level: 'LOW', color: 'text-green-400', border: 'border-green-500/50', bg: 'bg-green-500/10' };

  return (
    <div className={`border ${riskLevel.border} ${riskLevel.bg} backdrop-blur-md p-6 relative fade-in`} style={{ animationDelay: `${index * 100}ms` }}>
      <div className="corner-brackets"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-['Rajdhani'] text-2xl font-semibold tracking-wider uppercase text-cyan-100 mb-1">
              {terrain.plot_id}
            </h3>
            <p className="font-mono text-xs text-cyan-500/60">Elevation: {terrain.elevation}m</p>
          </div>
          <div className={`${riskLevel.bg} border ${riskLevel.border} px-3 py-1`}>
            <span className={`font-mono text-xs uppercase tracking-widest ${riskLevel.color}`}>
              {riskLevel.level} RISK
            </span>
          </div>
        </div>

        {/* Slope Visualization */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs text-cyan-500/70 uppercase">Slope Angle</span>
            <span className={`font-mono text-2xl font-bold ${riskLevel.color}`}>{terrain.slope_angle.toFixed(1)}°</span>
          </div>
          <div className="h-3 bg-black/50 border border-white/10 overflow-hidden relative">
            <div 
              className={`h-full ${
                terrain.slope_angle > 30 ? 'bg-red-400' :
                terrain.slope_angle > 20 ? 'bg-orange-400' :
                terrain.slope_angle > 10 ? 'bg-amber-400' : 'bg-green-400'
              }`}
              style={{ width: `${Math.min((terrain.slope_angle / 40) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Analysis Grid */}
        <div className="grid grid-cols-2 gap-3">
          <AnalysisItem 
            icon={Mountain} 
            label="SLOPE CATEGORY" 
            value={terrain.slope_category.replace('_', ' ').toUpperCase()} 
          />
          <AnalysisItem 
            icon={AlertTriangle} 
            label="EROSION RISK" 
            value={terrain.erosion_risk.toUpperCase()} 
          />
          <AnalysisItem 
            icon={Tractor} 
            label="MACHINERY" 
            value={terrain.machine_accessibility.toUpperCase()} 
          />
          <AnalysisItem 
            icon={TrendingUp} 
            label="RUNOFF RISK" 
            value={terrain.runoff_risk.toUpperCase()} 
          />
        </div>
      </div>
    </div>
  );
};

const AnalysisItem = ({ icon: Icon, label, value }) => {
  return (
    <div className="bg-black/30 border border-white/5 p-3">
      <div className="flex items-center space-x-2 mb-2">
        <Icon className="w-3 h-3 text-cyan-400 opacity-70" />
        <span className="font-mono text-[10px] text-cyan-500/70 uppercase tracking-wider">{label}</span>
      </div>
      <div className="font-mono text-sm font-bold text-green-400">{value}</div>
    </div>
  );
};

export default TerrainView;
