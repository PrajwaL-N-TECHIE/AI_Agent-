#!/usr/bin/env python3
"""
TERRA-PRIME Smart Agriculture System - Backend API Testing
Tests all API endpoints for deployment readiness
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, List

class TERRAPRIMEAPITester:
    def __init__(self, base_url="https://smarthill-agri.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.expected_plots = ["PLOT-A1", "PLOT-B2", "PLOT-C3", "PLOT-D4"]

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")

    def make_request(self, endpoint: str) -> tuple[bool, Dict[str, Any], int]:
        """Make API request and return success, data, status_code"""
        url = f"{self.base_url}/api{endpoint}"
        try:
            print(f"\n🔍 Testing: {url}")
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    return True, data, response.status_code
                except json.JSONDecodeError:
                    return False, {"error": "Invalid JSON response"}, response.status_code
            else:
                return False, {"error": f"HTTP {response.status_code}"}, response.status_code
                
        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}, 0

    def test_system_status(self):
        """Test GET /api/ - System status"""
        success, data, status = self.make_request("/")
        
        if success:
            if "message" in data and "status" in data:
                if "TERRA-PRIME" in data["message"] and data["status"] == "operational":
                    self.log_test("System Status", True, f"- {data['message']}")
                    return True
                else:
                    self.log_test("System Status", False, "- Invalid response format")
            else:
                self.log_test("System Status", False, "- Missing required fields")
        else:
            self.log_test("System Status", False, f"- {data.get('error', 'Unknown error')}")
        
        return False

    def test_sensors_latest(self):
        """Test GET /api/sensors/latest - Should return 4 plots with sensor data"""
        success, data, status = self.make_request("/sensors/latest")
        
        if not success:
            self.log_test("Sensors Latest", False, f"- {data.get('error', 'Request failed')}")
            return False

        # Validate response structure
        if "data" not in data:
            self.log_test("Sensors Latest", False, "- Missing 'data' field")
            return False

        sensors = data["data"]
        if len(sensors) != 4:
            self.log_test("Sensors Latest", False, f"- Expected 4 plots, got {len(sensors)}")
            return False

        # Validate each sensor reading
        required_fields = ["plot_id", "temperature", "humidity", "soil_moisture", "soil_ph", 
                          "slope_angle", "elevation", "nitrogen", "phosphorus", "potassium", "timestamp"]
        
        plot_ids_found = []
        for sensor in sensors:
            plot_ids_found.append(sensor.get("plot_id"))
            for field in required_fields:
                if field not in sensor:
                    self.log_test("Sensors Latest", False, f"- Missing field '{field}' in sensor data")
                    return False

        # Check if all expected plots are present
        missing_plots = set(self.expected_plots) - set(plot_ids_found)
        if missing_plots:
            self.log_test("Sensors Latest", False, f"- Missing plots: {missing_plots}")
            return False

        self.log_test("Sensors Latest", True, f"- All 4 plots present with complete sensor data")
        return True

    def test_drone_status(self):
        """Test GET /api/drone/status - Should return 4 drones with NDVI, battery, altitude data"""
        success, data, status = self.make_request("/drone/status")
        
        if not success:
            self.log_test("Drone Status", False, f"- {data.get('error', 'Request failed')}")
            return False

        if "data" not in data:
            self.log_test("Drone Status", False, "- Missing 'data' field")
            return False

        drones = data["data"]
        if len(drones) != 4:
            self.log_test("Drone Status", False, f"- Expected 4 drones, got {len(drones)}")
            return False

        # Validate drone data structure
        required_fields = ["plot_id", "ndvi", "battery_level", "altitude", "speed", 
                          "crop_health_score", "stress_detected", "timestamp"]
        
        plot_ids_found = []
        for drone in drones:
            plot_ids_found.append(drone.get("plot_id"))
            for field in required_fields:
                if field not in drone:
                    self.log_test("Drone Status", False, f"- Missing field '{field}' in drone data")
                    return False
            
            # Validate NDVI range (-1 to 1)
            ndvi = drone.get("ndvi", 0)
            if not (-1 <= ndvi <= 1):
                self.log_test("Drone Status", False, f"- Invalid NDVI value: {ndvi}")
                return False
            
            # Validate battery level (0-100)
            battery = drone.get("battery_level", 0)
            if not (0 <= battery <= 100):
                self.log_test("Drone Status", False, f"- Invalid battery level: {battery}")
                return False

        # Check if all expected plots are present
        missing_plots = set(self.expected_plots) - set(plot_ids_found)
        if missing_plots:
            self.log_test("Drone Status", False, f"- Missing plots: {missing_plots}")
            return False

        self.log_test("Drone Status", True, f"- All 4 drones present with valid telemetry data")
        return True

    def test_terrain_analysis(self):
        """Test GET /api/terrain/analysis - Should return terrain analysis for 4 plots"""
        success, data, status = self.make_request("/terrain/analysis")
        
        if not success:
            self.log_test("Terrain Analysis", False, f"- {data.get('error', 'Request failed')}")
            return False

        if "data" not in data:
            self.log_test("Terrain Analysis", False, "- Missing 'data' field")
            return False

        terrain_data = data["data"]
        if len(terrain_data) != 4:
            self.log_test("Terrain Analysis", False, f"- Expected 4 terrain analyses, got {len(terrain_data)}")
            return False

        # Validate terrain analysis structure
        required_fields = ["plot_id", "slope_category", "erosion_risk", "machine_accessibility", 
                          "runoff_risk", "slope_angle", "elevation"]
        
        valid_slope_categories = ["gentle", "moderate", "steep", "very_steep"]
        valid_risk_levels = ["low", "medium", "high", "critical"]
        valid_accessibility = ["full", "limited", "none"]
        
        plot_ids_found = []
        for terrain in terrain_data:
            plot_ids_found.append(terrain.get("plot_id"))
            for field in required_fields:
                if field not in terrain:
                    self.log_test("Terrain Analysis", False, f"- Missing field '{field}' in terrain data")
                    return False
            
            # Validate categorical values
            if terrain.get("slope_category") not in valid_slope_categories:
                self.log_test("Terrain Analysis", False, f"- Invalid slope category: {terrain.get('slope_category')}")
                return False
            
            if terrain.get("erosion_risk") not in valid_risk_levels:
                self.log_test("Terrain Analysis", False, f"- Invalid erosion risk: {terrain.get('erosion_risk')}")
                return False
            
            if terrain.get("machine_accessibility") not in valid_accessibility:
                self.log_test("Terrain Analysis", False, f"- Invalid accessibility: {terrain.get('machine_accessibility')}")
                return False

        # Check if all expected plots are present
        missing_plots = set(self.expected_plots) - set(plot_ids_found)
        if missing_plots:
            self.log_test("Terrain Analysis", False, f"- Missing plots: {missing_plots}")
            return False

        self.log_test("Terrain Analysis", True, f"- All 4 plots present with valid terrain analysis")
        return True

    def test_recommendations(self):
        """Test GET /api/recommendations - Should return AI recommendations"""
        success, data, status = self.make_request("/recommendations")
        
        if not success:
            self.log_test("AI Recommendations", False, f"- {data.get('error', 'Request failed')}")
            return False

        if "data" not in data:
            self.log_test("AI Recommendations", False, "- Missing 'data' field")
            return False

        recommendations = data["data"]
        
        # Recommendations might be empty if no conditions are met, but structure should be valid
        if len(recommendations) == 0:
            self.log_test("AI Recommendations", True, "- No recommendations generated (normal if conditions not met)")
            return True

        # Validate recommendation structure
        required_fields = ["plot_id", "recommendation_type", "priority", "message", 
                          "confidence", "triggered_by", "timestamp"]
        
        valid_types = ["irrigation", "fertilizer", "erosion_control", "harvest"]
        valid_priorities = ["low", "medium", "high", "critical"]
        
        for rec in recommendations:
            for field in required_fields:
                if field not in rec:
                    self.log_test("AI Recommendations", False, f"- Missing field '{field}' in recommendation")
                    return False
            
            # Validate categorical values
            if rec.get("recommendation_type") not in valid_types:
                self.log_test("AI Recommendations", False, f"- Invalid recommendation type: {rec.get('recommendation_type')}")
                return False
            
            if rec.get("priority") not in valid_priorities:
                self.log_test("AI Recommendations", False, f"- Invalid priority: {rec.get('priority')}")
                return False
            
            # Validate confidence score (0-100)
            confidence = rec.get("confidence", 0)
            if not (0 <= confidence <= 100):
                self.log_test("AI Recommendations", False, f"- Invalid confidence score: {confidence}")
                return False

        self.log_test("AI Recommendations", True, f"- {len(recommendations)} valid recommendations generated")
        return True

    def test_system_stats(self):
        """Test GET /api/system/stats - Should return system statistics"""
        success, data, status = self.make_request("/system/stats")
        
        if not success:
            self.log_test("System Stats", False, f"- {data.get('error', 'Request failed')}")
            return False

        # Validate system stats structure
        required_fields = ["total_plots", "active_sensors", "avg_temperature", "avg_soil_moisture", 
                          "avg_crop_health", "plots_with_stress", "system_uptime"]
        
        for field in required_fields:
            if field not in data:
                self.log_test("System Stats", False, f"- Missing field '{field}' in system stats")
                return False

        # Validate specific values
        if data.get("total_plots") != 4:
            self.log_test("System Stats", False, f"- Expected 4 total plots, got {data.get('total_plots')}")
            return False

        if data.get("active_sensors") != 4:
            self.log_test("System Stats", False, f"- Expected 4 active sensors, got {data.get('active_sensors')}")
            return False

        # Validate numeric ranges
        avg_temp = data.get("avg_temperature", 0)
        if not (-10 <= avg_temp <= 50):  # Reasonable temperature range
            self.log_test("System Stats", False, f"- Unrealistic average temperature: {avg_temp}")
            return False

        avg_moisture = data.get("avg_soil_moisture", 0)
        if not (0 <= avg_moisture <= 100):
            self.log_test("System Stats", False, f"- Invalid soil moisture percentage: {avg_moisture}")
            return False

        avg_health = data.get("avg_crop_health", 0)
        if not (0 <= avg_health <= 100):
            self.log_test("System Stats", False, f"- Invalid crop health percentage: {avg_health}")
            return False

        plots_stress = data.get("plots_with_stress", 0)
        if not (0 <= plots_stress <= 4):
            self.log_test("System Stats", False, f"- Invalid plots with stress count: {plots_stress}")
            return False

        self.log_test("System Stats", True, f"- All statistics valid and within expected ranges")
        return True

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting TERRA-PRIME API Testing...")
        print(f"📡 Base URL: {self.base_url}")
        print("=" * 60)

        # Run all tests
        tests = [
            self.test_system_status,
            self.test_sensors_latest,
            self.test_drone_status,
            self.test_terrain_analysis,
            self.test_recommendations,
            self.test_system_stats
        ]

        for test in tests:
            test()

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 TEST SUMMARY")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 ALL TESTS PASSED - API is ready for deployment!")
            return 0
        else:
            print("⚠️  SOME TESTS FAILED - Review issues before deployment")
            return 1

def main():
    tester = TERRAPRIMEAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())