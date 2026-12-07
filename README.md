<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f2a1d,40:2f6f4f,75:c9d6c0,100:e8a23a&height=270&section=header&text=GIRI-RAKSHA&fontSize=72&fontColor=f4f1e6&animation=fadeIn&fontAlignY=38&desc=%E0%A4%97%E0%A4%BF%E0%A4%B0%E0%A4%BF%20%C2%B7%20mountain%20%20%E0%A4%B0%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%BE%20%C2%B7%20protection&descAlignY=60&descSize=21&descColor=f4f1e6" width="100%" />

<a href="#">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=19&pause=1100&color=E8A23A&center=true&vCenter=true&width=780&lines=%E2%9B%B0%EF%B8%8F+Rain%2C+soil%2C+slope%2C+river%2C+reports+%E2%86%92+one+risk+score;%F0%9F%9F%A6+BLUE+%E2%86%92+%F0%9F%9F%A8+YELLOW+%E2%86%92+%F0%9F%9F%A7+ORANGE+%E2%86%92+%F0%9F%9F%A5+RED;%F0%9F%9B%A3%EF%B8%8F+Block+a+road.+Watch+a+village+become+isolated.;%F0%9F%93%A1+Early+warning%2C+then+field+action;%E2%9C%85+Honest+about+what+is+real+and+what+is+simulated" alt="typing animation" />
</a>

<br/><br/>

![SIH](https://img.shields.io/badge/Smart%20India%20Hackathon-Prototype-E8A23A?style=for-the-badge&labelColor=0f2a1d)
![Region](https://img.shields.io/badge/Region-North%20East%20India-2F6F4F?style=for-the-badge)
![Mode](https://img.shields.io/badge/Mode-No--login%20demo-1F6FB2?style=for-the-badge)
![Data](https://img.shields.io/badge/Data-Simulated%20%2B%20OGD%20reference-8A5A2B?style=for-the-badge)
![Built with](https://img.shields.io/badge/Built%20with-Lovable-FF3E8A?style=for-the-badge)

**[⛰️ Problem](#️-the-problem)** &nbsp;•&nbsp; **[🧭 Architecture](#-four-layers-one-picture)** &nbsp;•&nbsp; **[🧮 Risk Engine](#-the-risk-engine)** &nbsp;•&nbsp; **[🛣️ Isolation](#️-village-isolation)** &nbsp;•&nbsp; **[🎬 Demo](#-the-3-minute-demo)** &nbsp;•&nbsp; **[🚀 Run It](#-run-it)**

<br/>

### 🌐 **[Open the live app → giri-raksha-guardian.lovable.app](https://giri-raksha-guardian.lovable.app)**

</div>

<br/>

```text
                          ▲
                         ╱ ╲              ▲
                ▲       ╱   ╲            ╱ ╲        ▲
               ╱ ╲     ╱  ·  ╲    ▲     ╱   ╲      ╱ ╲
          ▲   ╱   ╲___╱  ···  ╲__╱ ╲___╱     ╲____╱   ╲   ▲
         ╱ ╲_╱  ~ ~ contour lines of risk ~ ~           ╲_╱ ╲
   ─────────────────────────────────────────────────────────────
     village ● ─────── road R-17 ───✕─── ● junction ──── ● HQ
        │                  blocked              │
     ISOLATED                                CONNECTED
```

<br/>

## ⛰️ The Problem

In the hills of North East India, a single stretch of rain can loosen a slope, swell a stream and cut the **one road** a village depends on. The warning signs exist (rainfall, wet soil, creeping ground, rising water, a neighbour's phone call), but they live in different places and nobody sees them together.

**Giri-Raksha** brings them into one **district control-room dashboard**. It scores the risk, draws it on a map, finds which villages have been cut off, raises the alert and says what the field team should do next.

> **The loop it demonstrates:** data → risk analysis → map → early warning → alert cascade → road connectivity → village isolation → field action.

<br/>

## ✅ Honest by Design

This is a **hackathon prototype**, and it says so on screen: **"SIH prototype · No-login demonstration mode"**. Nothing here pretends to be a live government system.

| What you see | What it really is |
|:--|:--|
| 🌧️ Rainfall and soil-moisture history | **REAL REFERENCE DATA**: Open Government Data Platform India (data.gov.in) and IMD datasets, labelled as historical, never as live |
| 📟 Rain gauges, tiltmeters, GNSS, water-level sensors | **SIMULATED DEMO DATA**: tagged "Simulated sensor feed" |
| 📱 Village alerts | **SIMULATED SMS**: labelled as such, no real messages are sent |
| 🧑‍✈️ Operator "Aditi Chhetri" | **Simulated identity**: there is no login and no authentication |
| 🛰️ Satellite layer (L1) | Represented in the architecture, **not** a live feed |
| 🧮 Risk score | A **transparent weighted formula**, not a trained ML model |

<br/>

## 🧭 Four Layers, One Picture

```mermaid
flowchart TD
    L0["🧑‍🌾 <b>L0 · Community Sentinel</b><br/>citizen and field reports"]
    L1["🛰️ <b>L1 · Wide-Area Screening</b><br/>satellite-scale context"]
    L2["📟 <b>L2 · Instrumented Sites</b><br/>rain, soil, tilt, GNSS, water level"]
    L3["🧠 <b>L3 · Fusion, Alerts, Dashboard</b><br/>risk engine, map, alerts, actions"]

    L0 --> L3
    L1 --> L3
    L2 --> L3

    style L0 fill:#2f6f4f,color:#f4f1e6,stroke:#0f2a1d
    style L1 fill:#1f6fb2,color:#f4f1e6,stroke:#0f2a1d
    style L2 fill:#8a5a2b,color:#f4f1e6,stroke:#0f2a1d
    style L3 fill:#e8a23a,color:#0f2a1d,stroke:#0f2a1d
```

For this MVP, the physical and external parts (L1 and L2, plus government integrations) are **simulated in software** and labelled that way.

<br/>

## 🗺️ Eight Screens

<table>
<tr>
<td width="50%" valign="top">

### 📊 Overview
Six KPI cards (active alerts, critical zones, villages and roads at risk, isolated villages, active sensors) computed from the dataset. It answers one question: **what needs action right now?**

</td>
<td width="50%" valign="top">

### 🗺️ Risk Map
A live **Leaflet + OpenStreetMap** map of villages, roads, sensors, reports and risk zones. Click a zone for its score, readings, drivers and recommended action.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🚨 Alerts
Each alert has an ID, severity, location, trigger, affected villages, recommended action and a status you can change: **Active → Acknowledged → Resolved**.

</td>
<td width="50%" valign="top">

### 📋 Incidents
Track incidents, resolve them out of the active queue and keep the history.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🧑‍🔧 Field Operations
Citizen and field **report form** (works offline-first) plus the recommended response: verify the site, alert the village, prepare evacuation, inspect the road, pre-position a team.

</td>
<td width="50%" valign="top">

### 🧠 AI Insights
**Explainable risk analysis**: which signals drove the score, in plain language. No invented accuracy numbers.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🧾 Reports
Risk summary, alert history, affected villages, road status and sensor anomalies, with **Export Demo Report**.

</td>
<td width="50%" valign="top">

### ⚙️ Settings
Demo controls and the **Data Sources** panel that separates real reference data from simulated data.

</td>
</tr>
</table>

<br/>

## 🧮 The Risk Engine

No black box. Five signals are normalised to **0–100** and combined with fixed, visible weights:

```text
risk_score =  rainfall   × 0.30
           +  soil       × 0.20
           +  movement   × 0.25
           +  water      × 0.15
           +  reports    × 0.10
```

```mermaid
pie showData title How each signal counts toward the score
    "Rainfall" : 30
    "Ground movement" : 25
    "Soil moisture" : 20
    "Water level and rise" : 15
    "Citizen and field reports" : 10
```

| Score | Level | |
|:-:|:--|:--|
| 0 to 24 | **BLUE** | 🟦 Normal |
| 25 to 49 | **YELLOW** | 🟨 Watch |
| 50 to 74 | **ORANGE** | 🟧 High |
| 75 to 100 | **RED** | 🟥 Critical |

Severity is never shown by color alone. It always comes with **icon + text + status**.

### 🪨 Two engines, not one muddy score

| 🪨 Landslide engine | 🌊 Flash-flood engine |
|:--|:--|
| Rainfall intensity and duration | Rainfall |
| Soil moisture | Water level |
| Ground displacement | Water-level **rise rate** |
| Historical site risk | Catchment risk |
| → score + severity | → score + severity |

<br/>

## 🛣️ Village Isolation

The signature feature. The road network is a **graph**: villages, junctions, the district HQ and the hospital are nodes, and road segments are edges. Block a road and a **reachability check** (BFS) asks every village one question: *can you still reach HQ or the hospital?* No path means **ISOLATED**. The label is computed, never hardcoded.

```mermaid
flowchart LR
    V1(["🏘️ Nongriat"]) -- "R-17 ❌ BLOCKED" --- J1{{"Junction"}}
    J1 --- V2(["🏘️ Village B"])
    J1 --- HQ[["🏛️ District HQ"]]
    HQ --- H[["🏥 Hospital"]]

    style V1 fill:#c0392b,color:#ffffff,stroke:#0f2a1d
    style J1 fill:#c9d6c0,color:#0f2a1d,stroke:#0f2a1d
    style V2 fill:#2f6f4f,color:#f4f1e6,stroke:#0f2a1d
    style HQ fill:#e8a23a,color:#0f2a1d,stroke:#0f2a1d
    style H fill:#e8a23a,color:#0f2a1d,stroke:#0f2a1d
```

```text
Village : Nongriat
Status  : ISOLATED
Reason  : Only connecting road segment R-17 is blocked.
Route   : none detected
Action  : deploy field team, establish emergency communication
```

| Status | Meaning |
|:--|:--|
| ✅ **CONNECTED** | A path to HQ or the hospital exists |
| ⚠️ **AT RISK** | A road on the path is critically risky |
| ⛔ **ISOLATED** | No path remains |

<br/>

## 🎛️ The Scenario Simulator

Pick a scenario and the **whole system** responds: sensors, risk scores, map severity, alert count, affected villages, road status, response priority and recommended action all update together, not just a line of text.

| Scenario | What changes |
|:--|:--|
| 🌤️ **Normal Day** | Mostly blue and yellow, no critical alerts, villages connected |
| 🌧️ **Heavy Rainfall** | Rainfall climbs, zones move to yellow or orange |
| ⛈️ **Extreme Rainfall** | Rainfall and soil moisture spike, a **critical alert** is created, a road is flagged |
| 🪨 **Landslide Warning** | Ground movement rises, orange or red zones, road **AT RISK** |
| 🌊 **Flash Flood** | Water level and rise rate climb, the flood engine triggers |
| 🚧 **Road Blockage + Isolation** | A road goes **BLOCKED**, reachability runs, a village is **ISOLATED** |

<br/>

## 📡 The Alert Cascade

```mermaid
sequenceDiagram
    autonumber
    participant S as 🏛️ State Authority
    participant D as 🖥️ District Control Room
    participant B as 🏘️ Block / Panchayat
    participant V as 🧑‍🌾 Village Volunteer

    S->>D: alert dispatched (simulated)
    D->>B: field verification requested
    B->>V: village notification queued (SIMULATED SMS)
```

<br/>

## 🎬 The 3-Minute Demo

| Step | Do this | You should see |
|:-:|:--|:--|
| **1** | Open the app | Overview opens directly: risk, map, alerts, villages, roads |
| **2** | Open **Risk Map**, click a red or orange zone | Rainfall, soil moisture, movement, score and explanation |
| **3** | Open **Demo Scenarios** → **Extreme Rainfall** | Sensors, scores and map change automatically |
| **4** | Open **Alerts** | A fresh **RED** alert |
| **5** | **Block a road** | Reachability runs, a village turns **ISOLATED** |
| **6** | Open **Field Operations** | Verify, alert, evacuate, inspect, pre-position |
| **7** | Open **AI Insights** | Explainable risk factors, signal by signal |

<br/>

## 💾 Offline-First, Local Data

- Alerts, reports, scenario state and sensor state **persist locally**, so the demo keeps working without a backend or network after the first load.
- Citizen reports carry a sync state: **OFFLINE CAPTURED**, **PENDING SYNC** or **SYNCED**.
- Submitting a report saves it, puts it on the map, recalculates the local risk and can raise or update an alert.

<br/>

## 🧱 Tech Stack

<div align="center">

![React](https://img.shields.io/badge/-React-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/-Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/-Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white)
![Recharts](https://img.shields.io/badge/-Recharts-22B5BF?style=flat-square)
![OpenStreetMap](https://img.shields.io/badge/-OpenStreetMap-7EBC6F?style=flat-square&logo=openstreetmap&logoColor=white)

</div>

| Layer | Choice |
|:--|:--|
| **Frontend** | React + TypeScript |
| **Styling** | Tailwind CSS, command-center look |
| **Map** | Leaflet + OpenStreetMap |
| **Charts** | Recharts |
| **Risk engine** | Deterministic TypeScript scoring module |
| **Connectivity** | BFS reachability over a small demo road graph |
| **Storage** | Local persistence (no external backend) |
| **Data** | JSON and CSV seed files |

<br/>

## 🧾 Data Sources

| Source | Used for | Type |
|:--|:--|:--|
| **OGD India** (data.gov.in) | Historical rainfall and soil-moisture reference | 🟢 **REAL REFERENCE DATA** |
| **IMD** | Meteorological reference | 🟢 **REAL REFERENCE DATA** |
| **OpenStreetMap** | Base map and road/network demonstration | 🟢 **REAL REFERENCE DATA** |
| **Synthetic simulator** | Sensors, ground displacement, reports, alerts, scenarios | 🟠 **SIMULATED DEMO DATA** |

> *Demo data · Historical OGD references + simulated live feeds*

<br/>

## 🚀 Run It

**Prerequisites:** Node.js and npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)).

```bash
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

Or just open the **[live app](https://giri-raksha-guardian.lovable.app)**.

<details>
<summary><b>🛠️ Continue building in Lovable</b></summary>

<br/>

This project was built with [Lovable](https://lovable.dev). Continue developing it in the [Lovable editor](https://lovable.dev/projects/62fa26d7-e093-4184-a19f-d5ce0572c87a). Every change made in Lovable is committed to this repository, and changes pushed to `main` sync back into Lovable.

</details>

<br/>

<div align="center">

### ⭐ If Giri-Raksha helps you picture safer hills, drop a star! ⭐

*Built for Smart India Hackathon. Honest about what is real, clear about what is simulated.*

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:e8a23a,35:c9d6c0,70:2f6f4f,100:0f2a1d&height=110&section=footer" width="100%" />

</div>
