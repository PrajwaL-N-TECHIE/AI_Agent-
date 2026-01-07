import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Thermometer, Droplets, Activity, Cpu, Radio, TrendingUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [sensorData, setSensorData] = useState([]);
  const [systemStats, setSystemStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Update every 30 seconds
    const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000);
    
    return () => {
      clearInterval(interval);
      clearInterval(timeInterval);
    };
  }, []);

  const fetchData = async () => {
    try {
      const [sensorsRes, statsRes] = await Promise.all([
        axios.get(`${API}/sensors/latest`),
        axios.get(`${API}/system/stats`)
      ]);
      
      setSensorData(sensorsRes.data.data || []);
      setSystemStats(statsRes.data || {});
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-mono text-cyan-400 text-sm uppercase tracking-widest">Initializing System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-[#050505]" data-testid="dashboard-page">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-['Orbitron'] text-4xl font-bold tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400 mb-2">
              CONTROL CENTER
            </h1>
            <p className="font-mono text-xs text-cyan-500/80 uppercase tracking-[0.2em]">
              Real-time Monitoring System
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-2xl font-bold text-green-400">
              {currentTime.toLocaleTimeString()}
            </div>
            <div className="font-mono text-xs text-cyan-500/60">
              {currentTime.toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* System Stats Grid */}
        {systemStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={Thermometer}
              label="AVG TEMPERATURE"
              value={`${systemStats.avg_temperature}°C`}
              status="normal"
            />
            <StatCard
              icon={Droplets}
              label="AVG SOIL MOISTURE"
              value={`${systemStats.avg_soil_moisture}%`}
              status="normal"
            />
            <StatCard
              icon={Activity}
              label="AVG CROP HEALTH"
              value={`${systemStats.avg_crop_health}%`}
              status={systemStats.avg_crop_health > 70 ? 'good' : 'warning'}
            />
            <StatCard
              icon={Radio}
              label="ACTIVE SENSORS"
              value={systemStats.active_sensors}
              status="good"
            />
          </div>
        )}

        {/* Plot Data Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sensorData.map((sensor, idx) => (
            <PlotCard key={sensor.plot_id} sensor={sensor} index={idx} />
          ))}
        </div>

        {/* System Status Log */}
        <div className="mt-8">
          <SystemLog stats={systemStats} />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, status }) => {
  const statusColors = {
    good: 'text-green-400 border-green-500/50 bg-green-500/10',
    normal: 'text-cyan-400 border-cyan-500/50 bg-cyan-500/10',
    warning: 'text-amber-400 border-amber-500/50 bg-amber-500/10',
    critical: 'text-red-400 border-red-500/50 bg-red-500/10'
  };

  return (
    <div className={`relative border backdrop-blur-md p-4 group hover:border-cyan-500/30 transition-colors ${statusColors[status]}`}>
      <div className="corner-brackets"></div>
      <div className="scanline-overlay"></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <Icon className="w-5 h-5 opacity-60" />
          <div className={`w-2 h-2 rounded-full ${status === 'good' || status === 'normal' ? 'bg-green-400 animate-pulse' : 'bg-amber-400 animate-pulse'}`}></div>
        </div>
        <div className="font-mono text-3xl font-bold mb-1 data-flicker">{value}</div>
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">{label}</div>
      </div>
    </div>
  );
};

const PlotCard = ({ sensor, index }) => {
  return (
    <div className="bg-[#0A0A0F]/80 border border-white/5 relative group p-4 fade-in" style={{ animationDelay: `${index * 100}ms` }}>
      <div className="corner-brackets"></div>
      <div className="scanline-overlay"></div>
      
      <div className="relative z-10">
        {/* Plot Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-['Rajdhani'] text-2xl font-semibold tracking-wider uppercase text-cyan-100">
              {sensor.plot_id}
            </h3>
            <p className="font-mono text-xs text-cyan-500/60">Elevation: {sensor.elevation}m | Slope: {sensor.slope_angle.toFixed(1)}°</p>
          </div>
          <Cpu className="w-8 h-8 text-cyan-400/50" />
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-3">
          <MetricItem label="TEMP" value={`${sensor.temperature}°C`} />
          <MetricItem label="HUMIDITY" value={`${sensor.humidity}%`} />
          <MetricItem label="MOISTURE" value={`${sensor.soil_moisture}%`} />
          <MetricItem label="pH" value={sensor.soil_ph} />
          <MetricItem label="N" value={`${sensor.nitrogen} ppm`} />
          <MetricItem label="P" value={`${sensor.phosphorus} ppm`} />
        </div>
      </div>
    </div>
  );
};

const MetricItem = ({ label, value }) => {
  return (
    <div className="bg-black/30 border border-white/5 p-2">
      <div className="font-mono text-xs text-cyan-500/70 uppercase tracking-wider mb-1">{label}</div>
      <div className="font-mono text-lg font-bold text-green-400">{value}</div>
    </div>
  );
};

const SystemLog = ({ stats }) => {
  return (
    <div className="bg-[#0A0A0F]/80 border border-white/5 relative p-4">
      <div className="corner-brackets"></div>
      <h3 className="font-['Rajdhani'] text-xl font-semibold tracking-wider uppercase text-cyan-100 mb-4">
        SYSTEM STATUS
      </h3>
      <div className="space-y-2 font-mono text-sm">
        <LogEntry status="success" message="All sensor networks operational" />
        <LogEntry status="success" message={`Monitoring ${stats?.total_plots || 0} plots across hilly terrain`} />
        <LogEntry status="info" message={`System uptime: ${stats?.system_uptime || 'N/A'}`} />
        {stats?.plots_with_stress > 0 && (
          <LogEntry status="warning" message={`${stats.plots_with_stress} plot(s) showing crop stress - AI analysis active`} />
        )}
      </div>
    </div>
  );
};

const LogEntry = ({ status, message }) => {
  const colors = {
    success: 'text-green-400',
    info: 'text-cyan-400',
    warning: 'text-amber-400',
    error: 'text-red-400'
  };

  return (
    <div className="flex items-center space-x-3">
      <div className={`w-2 h-2 rounded-full ${status === 'success' ? 'bg-green-400' : status === 'warning' ? 'bg-amber-400' : 'bg-cyan-400'}`}></div>
      <span className={colors[status]}>[{new Date().toLocaleTimeString()}]</span>
      <span className="text-gray-400">{message}</span>
    </div>
  );
};

export default Dashboard;
