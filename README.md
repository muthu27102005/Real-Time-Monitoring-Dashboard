# TNI26032 &mdash; ESP32 Water &amp; Energy Monitoring Dashboard

Low-cost IoT system for monitoring **water and energy consumption** in metal processing and fabrication plants, built for **TNI26032** at **SONA College of Technology (28-02-2026)**.

An **ESP32** reads water/energy sensors and pushes data to a **Node.js backend**, which exposes APIs consumed by a **web dashboard** that runs in any browser.

---

## 1. Project structure

- `server.js` &mdash; Node.js backend (HTTP API + static file hosting).
- `package.json` &mdash; Dependencies and start script.
- `public/index.html` &mdash; Dashboard UI (cards, machine list, charts).
- `esp32_client.ino` &mdash; ESP32 firmware (simulated sensors, HTTP POST).

---

## 2. Prerequisites

- Node.js 18+ installed on your laptop/PC.
- Arduino IDE (or PlatformIO) with ESP32 board support.
- ESP32 DevKit board connected to the same Wi-Fi network as your PC.

---

## 3. Running the dashboard backend

From the project folder:

```bash
cd "c:\Users\Ananth R\Downloads\Tn-impact"
npm install
npm start
```

The server will start on `http://localhost:3000` and serve the dashboard.

Open the dashboard in a browser:

- On the same PC: open `http://localhost:3000`
- From another device on the same network: use `http://<PC_LAN_IP>:3000`

---

## 4. Configuring the ESP32 firmware

Open `esp32_client.ino` in Arduino IDE and update:

```cpp
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";
const char* SERVER_BASE = "http://YOUR_PC_IP:3000"; // e.g. "http://192.168.1.10:3000"
```

- Replace `YOUR_PC_IP` with your laptop's IP address on the Wi-Fi network.
- Optionally change:
  - `PLANT_ID` (e.g. `plant1`)
  - `MACHINE_ID` (e.g. `furnace_01`, `press_02`)

Upload the sketch to the ESP32. Once running, it will:

- Connect to Wi-Fi.
- Every 5 seconds:
  - Generate simulated sensor values (flow, pressure, temperatures, power).
  - Integrate **total volume (L)** and **total energy (kWh)**.
  - Send JSON to `POST /api/data` on the backend.

When real sensors are available, replace the demo `read*` functions with actual ADC/serial/Modbus reads.

---

## 5. Dashboards and analytics

The dashboard shows:

- **Top cards**
  - Total water today (L).
  - Total energy today (kWh).
  - Current flow (L/min).
  - Current power (kW).
- **Machines status panel**
  - Latest status per machine (OK / High usage / Possible leak / Offline).
  - Flow and power per machine.
- **Time-series charts**
  - Water flow vs time.
  - Power vs time.

Status rules (demo):

- **Offline**: no data for more than 60s.
- **Possible leak**: last flow &gt; 40 L/min.
- **High usage**: last power &gt; 20 kW.

These thresholds can be tuned in `public/index.html`.

---

## 6. How this matches the problem statement

- **Low cost**: ESP32 + simple flow/pressure/temperature and energy modules, Node.js on existing PC.
- **Industrial focus**: monitoring water for cooling/cleaning and energy for furnaces and machinery.
- **Real-time monitoring**: continuous posting from ESP32 and live dashboard cards/charts.
- **Analytics & alerts**: per-machine status, trend charts, basic leak/over-consumption flags.
- **Scalability**: add more ESP32s with different `machine_id`s; dashboard automatically lists them.

