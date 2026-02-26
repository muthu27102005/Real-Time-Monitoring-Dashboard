#include <WiFi.h>
#include <HTTPClient.h>

// TODO: set these for your network and server
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";
const char* SERVER_BASE = "http://YOUR_PC_IP:3000"; // e.g. "http://192.168.1.10:3000"

// Identifiers
const char* PLANT_ID = "plant1";
const char* MACHINE_ID = "furnace_01";

// Demo: simulate sensor readings.
// Replace these with real sensor-reading functions for flow meter,
// temperature sensor, pressure sensor, and energy meter.

float totalVolumeL = 0.0;
float totalEnergyKwh = 0.0;

float readFlowLpm() {
  // Simulate 0–50 L/min
  return 10.0 + 20.0 * sin(millis() / 10000.0);
}

float readPressureBar() {
  return 2.0 + 0.3 * sin(millis() / 15000.0);
}

float readInletTempC() {
  return 25.0;
}

float readOutletTempC() {
  return 30.0 + 2.0 * sin(millis() / 12000.0);
}

float readVoltageV() {
  return 415.0;
}

float readCurrentA() {
  return 20.0 + 5.0 * sin(millis() / 8000.0);
}

float readPowerKw(float voltageV, float currentA) {
  // Rough approximation for demo
  return (voltageV * currentA * 0.8) / 1000.0;
}

void connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Connected. IP: ");
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  connectWifi();
}

unsigned long lastSendMs = 0;
const unsigned long SEND_INTERVAL_MS = 5000;

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWifi();
  }

  unsigned long now = millis();
  if (now - lastSendMs >= SEND_INTERVAL_MS) {
    lastSendMs = now;

    float flowLpm = readFlowLpm();
    float pressureBar = readPressureBar();
    float inletTempC = readInletTempC();
    float outletTempC = readOutletTempC();

    float voltageV = readVoltageV();
    float currentA = readCurrentA();
    float powerKw = readPowerKw(voltageV, currentA);

    // Integrate totals roughly for demo
    float minutes = SEND_INTERVAL_MS / 60000.0;
    totalVolumeL += flowLpm * minutes;
    totalEnergyKwh += powerKw * minutes / 60.0;

    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      String url = String(SERVER_BASE) + "/api/data";
      http.begin(url);
      http.addHeader("Content-Type", "application/json");

      String payload = "{";
      payload += "\"plant_id\":\"" + String(PLANT_ID) + "\",";
      payload += "\"machine_id\":\"" + String(MACHINE_ID) + "\",";
      payload += "\"water\":{";
      payload += "\"flow_lpm\":" + String(flowLpm, 2) + ",";
      payload += "\"volume_l\":" + String(totalVolumeL, 2) + ",";
      payload += "\"pressure_bar\":" + String(pressureBar, 2) + ",";
      payload += "\"inlet_temp_c\":" + String(inletTempC, 2) + ",";
      payload += "\"outlet_temp_c\":" + String(outletTempC, 2);
      payload += "},";
      payload += "\"energy\":{";
      payload += "\"voltage_v\":" + String(voltageV, 1) + ",";
      payload += "\"current_a\":" + String(currentA, 2) + ",";
      payload += "\"power_kw\":" + String(powerKw, 2) + ",";
      payload += "\"energy_kwh\":" + String(totalEnergyKwh, 3);
      payload += "}";
      payload += "}";

      int code = http.POST(payload);
      if (code > 0) {
        Serial.print("POST /api/data -> ");
        Serial.println(code);
      } else {
        Serial.print("POST failed: ");
        Serial.println(http.errorToString(code));
      }
      http.end();
    }
  }

  delay(50);
}

