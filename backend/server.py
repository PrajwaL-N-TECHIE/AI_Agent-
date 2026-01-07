from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta
import random
import math
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==========================================
# DATA MODELS
# ==========================================

class SensorReading(BaseModel):
    model_config = ConfigDict(extra="ignore")
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    plot_id: str
    temperature: float  # Celsius
    humidity: float  # percentage
    soil_moisture: float  # percentage
    soil_ph: float
    slope_angle: float  # degrees
    elevation: float  # meters
    nitrogen: float  # ppm
    phosphorus: float  # ppm
    potassium: float  # ppm

class DroneData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    plot_id: str
    ndvi: float  # Normalized Difference Vegetation Index (-1 to 1)
    battery_level: int  # percentage
    altitude: float  # meters
    speed: float  # m/s
    crop_health_score: float  # 0-100
    stress_detected: bool
    image_url: Optional[str] = None

class TerrainAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    plot_id: str
    slope_category: str  # "gentle", "moderate", "steep", "very_steep"
    erosion_risk: str  # "low", "medium", "high", "critical"
    machine_accessibility: str  # "full", "limited", "none"
    runoff_risk: str  # "low", "medium", "high"
    slope_angle: float
    elevation: float

class AIRecommendation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    plot_id: str
    recommendation_type: str  # "irrigation", "fertilizer", "erosion_control", "harvest"
    priority: str  # "low", "medium", "high", "critical"
    message: str
    confidence: float  # 0-100
    triggered_by: Dict[str, Any]

# ==========================================
# SIMULATION ENGINE
# ==========================================

class AgriSimulator:
    def __init__(self):
        self.time_step = 0
        self.plots = [
            {"id": "PLOT-A1", "base_elevation": 1200, "base_slope": 15},
            {"id": "PLOT-B2", "base_elevation": 1350, "base_slope": 25},
            {"id": "PLOT-C3", "base_elevation": 1100, "base_slope": 8},
            {"id": "PLOT-D4", "base_elevation": 1450, "base_slope": 35},
        ]
        
    def generate_sensor_data(self) -> List[SensorReading]:
        """Generate realistic sensor readings with gradual changes"""
        readings = []
        
        for plot in self.plots:
            # Add time-based variations
            time_factor = math.sin(self.time_step * 0.1)
            
            temp = 18 + 8 * time_factor + random.uniform(-1, 1)
            humidity = 65 + 15 * time_factor + random.uniform(-3, 3)
            soil_moisture = 45 + 20 * math.cos(self.time_step * 0.15) + random.uniform(-2, 2)
            
            reading = SensorReading(
                plot_id=plot["id"],
                temperature=round(temp, 1),
                humidity=round(max(30, min(95, humidity)), 1),
                soil_moisture=round(max(10, min(80, soil_moisture)), 1),
                soil_ph=round(6.2 + random.uniform(-0.3, 0.3), 1),
                slope_angle=plot["base_slope"] + random.uniform(-2, 2),
                elevation=plot["base_elevation"],
                nitrogen=round(45 + random.uniform(-5, 5), 1),
                phosphorus=round(35 + random.uniform(-4, 4), 1),
                potassium=round(200 + random.uniform(-15, 15), 1)
            )
            readings.append(reading)
        
        self.time_step += 1
        return readings
    
    def generate_drone_data(self) -> List[DroneData]:
        """Generate drone analytics data"""
        drone_data = []
        
        for plot in self.plots:
            # NDVI typically ranges from 0.2 (sparse) to 0.8 (dense vegetation)
            base_ndvi = 0.6 if plot["base_slope"] < 20 else 0.4
            ndvi = base_ndvi + random.uniform(-0.1, 0.1)
            
            # Crop health inversely related to slope
            base_health = 85 - (plot["base_slope"] * 1.2)
            health = base_health + random.uniform(-5, 5)
            
            drone = DroneData(
                plot_id=plot["id"],
                ndvi=round(max(0.2, min(0.9, ndvi)), 2),
                battery_level=random.randint(65, 95),
                altitude=random.uniform(80, 120),
                speed=random.uniform(3, 8),
                crop_health_score=round(max(40, min(100, health)), 1),
                stress_detected=health < 60 or ndvi < 0.45,
                image_url="https://images.pexels.com/photos/6872266/pexels-photo-6872266.jpeg"
            )
            drone_data.append(drone)
        
        return drone_data
    
    def analyze_terrain(self) -> List[TerrainAnalysis]:
        """Analyze terrain characteristics"""
        analyses = []
        
        for plot in self.plots:
            slope = plot["base_slope"]
            
            # Categorize based on slope
            if slope < 10:
                slope_cat = "gentle"
                erosion = "low"
                accessibility = "full"
            elif slope < 20:
                slope_cat = "moderate"
                erosion = "medium"
                accessibility = "full"
            elif slope < 30:
                slope_cat = "steep"
                erosion = "high"
                accessibility = "limited"
            else:
                slope_cat = "very_steep"
                erosion = "critical"
                accessibility = "none"
            
            runoff = "high" if slope > 25 else "medium" if slope > 15 else "low"
            
            analysis = TerrainAnalysis(
                plot_id=plot["id"],
                slope_category=slope_cat,
                erosion_risk=erosion,
                machine_accessibility=accessibility,
                runoff_risk=runoff,
                slope_angle=slope,
                elevation=plot["base_elevation"]
            )
            analyses.append(analysis)
        
        return analyses

# Global simulator instance
simulator = AgriSimulator()

# ==========================================
# AI DECISION ENGINE
# ==========================================

class DecisionEngine:
    @staticmethod
    async def generate_recommendations(sensors: List[SensorReading], 
                                      drones: List[DroneData],
                                      terrain: List[TerrainAnalysis]) -> List[AIRecommendation]:
        """Rule-based AI decision engine"""
        recommendations = []
        
        for i, sensor in enumerate(sensors):
            drone = drones[i]
            terr = terrain[i]
            plot_id = sensor.plot_id
            
            # Rule 1: Low soil moisture + high slope = irrigation needed
            if sensor.soil_moisture < 30 and sensor.slope_angle > 20:
                rec = AIRecommendation(
                    plot_id=plot_id,
                    recommendation_type="irrigation",
                    priority="high",
                    message=f"Critical irrigation needed for {plot_id}. Soil moisture at {sensor.soil_moisture}% on {sensor.slope_angle}° slope. Use drip irrigation to prevent runoff.",
                    confidence=92.5,
                    triggered_by={
                        "soil_moisture": sensor.soil_moisture,
                        "slope_angle": sensor.slope_angle
                    }
                )
                recommendations.append(rec)
            
            # Rule 2: Low NDVI = crop stress
            if drone.ndvi < 0.45:
                rec = AIRecommendation(
                    plot_id=plot_id,
                    recommendation_type="fertilizer",
                    priority="high",
                    message=f"Crop stress detected in {plot_id}. NDVI at {drone.ndvi}. Apply nitrogen-rich fertilizer. Current N level: {sensor.nitrogen} ppm.",
                    confidence=88.3,
                    triggered_by={
                        "ndvi": drone.ndvi,
                        "nitrogen": sensor.nitrogen
                    }
                )
                recommendations.append(rec)
            
            # Rule 3: High erosion risk
            if terr.erosion_risk in ["high", "critical"]:
                rec = AIRecommendation(
                    plot_id=plot_id,
                    recommendation_type="erosion_control",
                    priority="critical" if terr.erosion_risk == "critical" else "high",
                    message=f"Erosion risk {terr.erosion_risk} for {plot_id}. Slope: {terr.slope_angle}°. Implement terracing or contour farming immediately.",
                    confidence=95.7,
                    triggered_by={
                        "erosion_risk": terr.erosion_risk,
                        "slope_angle": terr.slope_angle
                    }
                )
                recommendations.append(rec)
            
            # Rule 4: High crop health = potential harvest
            if drone.crop_health_score > 85 and drone.ndvi > 0.65:
                rec = AIRecommendation(
                    plot_id=plot_id,
                    recommendation_type="harvest",
                    priority="medium",
                    message=f"Optimal harvest window approaching for {plot_id}. Crop health: {drone.crop_health_score}%, NDVI: {drone.ndvi}.",
                    confidence=82.1,
                    triggered_by={
                        "crop_health": drone.crop_health_score,
                        "ndvi": drone.ndvi
                    }
                )
                recommendations.append(rec)
        
        return recommendations

engine = DecisionEngine()

# ==========================================
# API ENDPOINTS
# ==========================================

@api_router.get("/")
async def root():
    return {"message": "TERRA-PRIME Agriculture System API", "status": "operational"}

@api_router.get("/sensors/latest")
async def get_latest_sensors():
    """Get latest sensor readings for all plots"""
    readings = simulator.generate_sensor_data()
    
    # Store in MongoDB
    for reading in readings:
        doc = reading.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.sensor_readings.insert_one(doc)
    
    return {"data": [r.model_dump() for r in readings]}

@api_router.get("/sensors/history/{plot_id}")
async def get_sensor_history(plot_id: str, limit: int = 50):
    """Get historical sensor data for a plot"""
    docs = await db.sensor_readings.find(
        {"plot_id": plot_id},
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit).to_list(limit)
    
    return {"plot_id": plot_id, "data": docs}

@api_router.get("/drone/status")
async def get_drone_status():
    """Get current drone telemetry for all plots"""
    drone_data = simulator.generate_drone_data()
    
    # Store in MongoDB
    for drone in drone_data:
        doc = drone.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.drone_data.insert_one(doc)
    
    return {"data": [d.model_dump() for d in drone_data]}

@api_router.get("/terrain/analysis")
async def get_terrain_analysis():
    """Get terrain analysis for all plots"""
    analyses = simulator.analyze_terrain()
    return {"data": [a.model_dump() for a in analyses]}

@api_router.get("/recommendations")
async def get_recommendations():
    """Get AI-generated recommendations"""
    # Get current data
    sensors = simulator.generate_sensor_data()
    drones = simulator.generate_drone_data()
    terrain = simulator.analyze_terrain()
    
    # Generate recommendations
    recommendations = await engine.generate_recommendations(sensors, drones, terrain)
    
    # Store in MongoDB
    for rec in recommendations:
        doc = rec.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.recommendations.insert_one(doc)
    
    return {"data": [r.model_dump() for r in recommendations]}

@api_router.get("/recommendations/history")
async def get_recommendations_history(limit: int = 20):
    """Get recent recommendations"""
    docs = await db.recommendations.find(
        {},
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit).to_list(limit)
    
    return {"data": docs}

@api_router.get("/system/stats")
async def get_system_stats():
    """Get overall system statistics"""
    sensors = simulator.generate_sensor_data()
    drones = simulator.generate_drone_data()
    
    avg_temp = sum(s.temperature for s in sensors) / len(sensors)
    avg_moisture = sum(s.soil_moisture for s in sensors) / len(sensors)
    avg_health = sum(d.crop_health_score for d in drones) / len(drones)
    plots_with_stress = sum(1 for d in drones if d.stress_detected)
    
    return {
        "total_plots": len(simulator.plots),
        "active_sensors": len(sensors),
        "avg_temperature": round(avg_temp, 1),
        "avg_soil_moisture": round(avg_moisture, 1),
        "avg_crop_health": round(avg_health, 1),
        "plots_with_stress": plots_with_stress,
        "system_uptime": "99.8%"
    }

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)