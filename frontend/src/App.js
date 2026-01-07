import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import DronePanel from "@/pages/DronePanel";
import TerrainView from "@/pages/TerrainView";
import Recommendations from "@/pages/Recommendations";
import Navigation from "@/components/Navigation";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/drone" element={<DronePanel />} />
          <Route path="/terrain" element={<TerrainView />} />
          <Route path="/recommendations" element={<Recommendations />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
