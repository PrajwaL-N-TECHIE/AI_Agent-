import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Battery, Navigation2, Gauge, Camera, Radio } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DronePanel = () => {
  const [droneData, setDroneData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API}/drone/status`);
      setDroneData(res.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching drone data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-mono text-cyan-400 text-sm uppercase tracking-widest">Loading Drone Systems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-[#050505]" data-testid="drone-panel">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-['Orbitron'] text-4xl font-bold tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400 mb-2">
            AERIAL ANALYTICS
          </h1>
          <p className="font-mono text-xs text-cyan-500/80 uppercase tracking-[0.2em]">
            Drone Surveillance & NDVI Monitoring
          </p>
        </div>

        {/* Drone Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {droneData.map((drone, idx) => (
            <DroneCard key={drone.plot_id} drone={drone} index={idx} />
          ))}
        </div>

        {/* NDVI Comparison Chart */}
        <div className="mt-8">
          <NDVIComparisonChart droneData={droneData} />
        </div>
      </div>
    </div>
  );
};

const DroneCard = ({ drone, index }) => {
  const healthStatus = drone.crop_health_score > 80 ? 'excellent' : 
                      drone.crop_health_score > 60 ? 'good' : 
                      drone.crop_health_score > 40 ? 'fair' : 'poor';
  
  const statusColor = drone.stress_detected ? 'border-red-500/50 bg-red-500/5' : 'border-cyan-500/30 bg-cyan-500/5';

  return (
    <div className={`border backdrop-blur-md p-6 relative group fade-in ${statusColor}`} style={{ animationDelay: `${index * 100}ms` }}>
      <div className="corner-brackets"></div>
      <div className="scanline-overlay"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-['Rajdhani'] text-2xl font-semibold tracking-wider uppercase text-cyan-100 mb-1">
              {drone.plot_id}
            </h3>
            <div className="flex items-center space-x-2">
              <Radio className="w-3 h-3 text-green-400" />
              <span className="font-mono text-xs text-green-400">ACTIVE</span>
            </div>
          </div>
          {drone.stress_detected && (
            <div className="bg-red-500/20 border border-red-500/50 px-3 py-1 text-red-400 font-mono text-xs uppercase tracking-widest animate-pulse">
              STRESS ALERT
            </div>
          )}
        </div>

        {/* Drone Image Feed */}
        <div className="mb-6 relative group/img">
          <div className="aspect-video bg-black/50 border border-white/10 overflow-hidden relative">
            <img 
              src={drone.image_url} 
              alt="Drone view" 
              className="w-full h-full object-cover opacity-80 group-hover/img:opacity-100 transition-opacity"
            />
            {/* HUD Overlay */}
            <div className="absolute inset-0 border-2 border-cyan-500/20 pointer-events-none">
              <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm px-2 py-1 font-mono text-xs text-cyan-400">
                LIVE FEED
              </div>
              <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 font-mono text-xs text-green-400">
                {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>

        {/* Telemetry Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <TelemetryItem icon={Activity} label="NDVI" value={drone.ndvi.toFixed(2)} color="green" />
          <TelemetryItem icon={Gauge} label="HEALTH" value={`${drone.crop_health_score}%`} color="cyan" />
          <TelemetryItem icon={Battery} label="BATTERY" value={`${drone.battery_level}%`} color="green" />
          <TelemetryItem icon={Navigation2} label="ALTITUDE" value={`${drone.altitude.toFixed(0)}m`} color="cyan" />
        </div>

        {/* Health Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs text-cyan-500/70 uppercase">Crop Health Status</span>
            <span className="font-mono text-xs text-green-400 uppercase">{healthStatus}</span>
          </div>
          <div className="h-2 bg-black/50 border border-white/10 overflow-hidden">
            <div 
              className={`h-full transition-all ${
                drone.crop_health_score > 70 ? 'bg-green-400' : 
                drone.crop_health_score > 50 ? 'bg-amber-400' : 'bg-red-400'
              }`}
              style={{ width: `${drone.crop_health_score}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TelemetryItem = ({ icon: Icon, label, value, color }) => {
  const colorClass = color === 'green' ? 'text-green-400' : 'text-cyan-400';
  
  return (
    <div className="bg-black/30 border border-white/5 p-3">
      <div className="flex items-center space-x-2 mb-2">
        <Icon className={`w-4 h-4 ${colorClass} opacity-70`} />
        <span className="font-mono text-xs text-cyan-500/70 uppercase tracking-wider">{label}</span>
      </div>
      <div className={`font-mono text-2xl font-bold ${colorClass}`}>{value}</div>
    </div>
  );
};

const NDVIComparisonChart = ({ droneData }) => {
  const chartData = droneData.map(d => ({
    plot: d.plot_id,
    ndvi: d.ndvi,
    health: d.crop_health_score
  }));

  return (
    <div className="bg-[#0A0A0F]/80 border border-white/5 relative p-6">
      <div className="corner-brackets"></div>
      <h3 className="font-['Rajdhani'] text-xl font-semibold tracking-wider uppercase text-cyan-100 mb-6">
        NDVI & HEALTH COMPARISON
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis 
            dataKey="plot" 
            stroke="rgba(0,240,255,0.5)" 
            style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
          />
          <YAxis 
            stroke="rgba(0,240,255,0.5)" 
            style={{ fontSize: '12px', fontFamily: 'JetBrains Mono' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(0,0,0,0.9)', 
              border: '1px solid rgba(0,240,255,0.3)',
              fontFamily: 'JetBrains Mono',
              fontSize: '12px'
            }}
          />
          <Bar dataKey="ndvi" fill="#39FF14" name="NDVI" />
          <Bar dataKey="health" fill="#00F0FF" name="Health (%)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DronePanel;
