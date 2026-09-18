# Giri Sentinel

============================================================

PROJECT: GIRI-RAKSHA

AI-BASED EARLY WARNING & LANDSLIDE RISK MONITORING SYSTEM

FOR THE NORTH EASTERN REGION

============================================================

ROLE

============================================================

Act as a combination of:

1. Senior disaster-management software architect

2. Senior GIS/product engineer

3. Senior AI/ML engineer

4. Senior UI/UX designer

5. Senior SIH hackathon evaluator

Your task is to build a lightweight but highly realistic

Minimum Viable Product (MVP) of Giri-Raksha.

This is an SIH prototype.

The objective is NOT to build the complete production system.

The objective is to demonstrate that the proposed system can

actually collect/represent multiple risk signals, calculate

risk, visualize vulnerable locations, detect road/village

isolation, generate alerts, and recommend actions.

The prototype must feel like a real government disaster

operations dashboard rather than a generic AI dashboard.

============================================================

CORE PROBLEM

============================================================

Giri-Raksha addresses landslides, flash floods, road blockages,

slope failures and resulting village isolation in the

North Eastern Region of India.

The system combines:

- Rainfall

- Soil moisture

- Ground movement

- Water level / rise rate

- Citizen/field reports

- Geographic road and village data

to identify risk early and support operational decisions.

The real architecture uses four layers:

L0 — Community Sentinel

L1 — Wide-Area Satellite Screening

L2 — Instrumented High-Risk Sites

L3 — AI Fusion, Alerts & Dashboard

For this MVP, software simulation is acceptable for components

that require physical sensors, satellite feeds or government

integrations.

NEVER falsely claim that simulated hardware or live government

integrations are actually operational.

============================================================

ABSOLUTE MVP PRINCIPLE

============================================================

BUILD LESS, BUT MAKE EVERY DEMONSTRATED FEATURE WORK.

Do not create 30 fake features.

Create approximately 7–9 highly polished operational modules.

Every important button should perform a visible action.

Every displayed number should originate from the demo dataset

or deterministic calculation.

Avoid empty charts, placeholder cards, "coming soon" screens,

dummy lorem ipsum text, or non-functional controls.

============================================================

NO LOGIN / AUTHENTICATION

============================================================

DO NOT create:

- Login

- Signup

- Password

- OTP

- Authentication

- Registration

- Protected routes

- Authentication redirects

- User credential forms

The application must open DIRECTLY on the Giri-Raksha

Overview dashboard.

Use this exact status label somewhere in the interface:

"SIH prototype · No-login demonstration mode"

If an operator identity is needed for realism, display a

SIMULATED identity only:

"Aditi Chhetri — District Control Room Operator"

Clearly label it as simulated/non-authenticated.

============================================================

PRIMARY USER

============================================================

Design primarily for:

District Control Room Operator

Secondary conceptual users:

- Field Officer

- Disaster Management Authority

- Village Volunteer

Do not build separate authentication flows for these roles.

A simple demo-role selector is acceptable if useful.

============================================================

PRIMARY NAVIGATION

============================================================

Create:

1. Overview

2. Risk Map

3. Alerts

4. Incidents

5. Field Operations

6. AI Insights

7. Reports

8. Settings

Overview must be the startup page.

============================================================

MODULE 1 — OVERVIEW DASHBOARD

============================================================

Create an operational disaster-control dashboard.

Top KPI cards:

- Active Alerts

- Critical Zones

- Villages At Risk

- Roads At Risk

- Isolated Villages

- Active Sensors

Example realistic demo values may be used initially,

but they MUST be generated from the dataset.

Do not hardcode the KPI numbers separately from the dataset.

Main dashboard sections:

A. LIVE RISK MAP

B. ACTIVE ALERTS

C. RAINFALL TREND

D. SENSOR HEALTH

E. VILLAGE ISOLATION

F. RESPONSE PRIORITY

The dashboard should immediately communicate:

"What requires action right now?"

============================================================

MODULE 2 — GIS RISK MAP

============================================================

Use an actual interactive map.

Preferred:

React + Leaflet/OpenStreetMap

Display:

- Villages

- Roads

- Rivers where practical

- Risk zones

- Sensor locations

- Citizen reports

- District/HQ/hospital locations

Risk colors:

BLUE   = Normal

YELLOW = Watch / elevated risk

ORANGE = High risk

RED    = Critical

Do not use excessive visual clutter.

Clicking a risk zone should open a detailed panel.

The panel should show:

- Location

- Risk level

- Risk score

- Rainfall

- Soil moisture

- Ground displacement

- Water level

- Recent reports

- Last updated

- Main risk factors

- Recommended action

============================================================

MODULE 3 — RISK ENGINE

============================================================

Implement a transparent deterministic risk-scoring engine.

Do NOT pretend that an advanced ML model is running unless

there is actually a trained model.

For MVP use an explainable weighted scoring model.

Example:

Rainfall contribution       = 30%

Soil moisture contribution = 20%

Ground movement             = 25%

Water level/rise            = 15%

Citizen/field reports      = 10%

Normalize each signal to 0–100.

Calculate:

risk_score =

    rainfall_score * 0.30 +

    soil_score * 0.20 +

    movement_score * 0.25 +

    water_score * 0.15 +

    report_score * 0.10

Convert to:

0–24   = BLUE

25–49  = YELLOW

50–74  = ORANGE

75–100 = RED

Show the calculation/explanation to the user.

Example:

"Risk score: 82/100"

"Primary drivers:

• Extreme rainfall

• Rising soil moisture

• Accelerating ground displacement"

This makes the system explainable.

============================================================

MODULE 4 — TWO RISK ENGINES

============================================================

Do NOT merge landslide and flash-flood logic into one

meaningless score.

Create two conceptual engines.

------------------------------------

LANDSLIDE ENGINE

------------------------------------

Inputs:

- Rainfall intensity

- Rainfall duration

- Soil moisture

- Ground displacement

- Historical/site risk

Output:

Landslide risk score + severity

------------------------------------

FLASH-FLOOD ENGINE

------------------------------------

Inputs:

- Rainfall

- Water level

- Water-level rise rate

- Catchment risk

Output:

Flood risk score + severity

Both engines use:

BLUE → YELLOW → ORANGE → RED

============================================================

MODULE 5 — SCENARIO SIMULATOR

============================================================

THIS IS ONE OF THE MOST IMPORTANT MVP FEATURES.

Create a "Simulate Event" control.

Provide scenarios:

1. Normal Conditions

2. Heavy Rainfall

3. Extreme Rainfall

4. Slope Movement Detected

5. Flash Flood Rising

6. Road Blockage

7. Village Isolation

When the user selects a scenario:

DO NOT merely change text.

Actually update:

- Sensor values

- Risk score

- Map severity

- Alert count

- affected villages

- road status

- response priority

- recommended action

Example:

Scenario:

"Extreme Rainfall"

System changes:

Rainfall → 145 mm / 24h

Soil moisture → 91%

Ground displacement → elevated

Risk score → 84

Severity → RED

Then automatically:

- Create critical alert

- Highlight affected zone

- Mark vulnerable road

- Check village connectivity

- Update response priority

- Recommend evacuation/pre-positioning

============================================================

MODULE 6 — ALERT ENGINE

============================================================

Create realistic alerts.

Every alert must contain:

- Alert ID

- Severity

- Location

- Trigger

- Timestamp

- Affected villages

- Recommended action

- Status

Example:

GR-AL-0042

RED

Location:

Mawphu Slope Cluster

Trigger:

Extreme rainfall + accelerating ground movement

Affected:

3 villages

1 road segment

Recommended action:

"Initiate field verification and prepare evacuation

route clearance."

Status:

ACTIVE / ACKNOWLEDGED / RESOLVED

============================================================

ALERT CASCADE

============================================================

Represent the conceptual alert chain:

State Authority

      ↓

District Control Room

      ↓

Block / Panchayat

      ↓

Village Volunteer

For MVP, simulate the cascade.

Show:

"Alert dispatched to District Control Room"

"Village notification queued"

"Field verification requested"

Do not claim actual government SMS delivery unless

a real SMS service is genuinely connected.

If SMS is simulated, label it:

"SIMULATED SMS"

============================================================

MODULE 7 — VILLAGE ISOLATION DETECTION

============================================================

This should be a signature feature.

Represent the road network as a graph.

Nodes:

- Villages

- Junctions

- District HQ

- Hospital

Edges:

- Road segments

Statuses:

CONNECTED

AT RISK

ISOLATED

When a road is blocked or becomes critically risky:

1. Mark road segment affected

2. Run graph reachability

3. Check whether each village can still reach

   the nearest district HQ/hospital

4. If no path exists:

   mark village as ISOLATED

Example:

Village: Nongriat

Status: ISOLATED

Reason:

"Only connecting road segment R-17 is blocked."

Alternative route:

"None detected."

Recommended action:

"Deploy field team / establish emergency communication."

IMPORTANT:

Do not simply hardcode "isolated" labels.

The demo should contain a small road graph and

actually perform the connectivity calculation.

============================================================

MODULE 8 — CITIZEN / FIELD REPORTING

============================================================

Create a lightweight report form.

Fields:

- Reporter type

- Location

- Incident type

- Severity

- Description

- Optional image placeholder/upload

- Timestamp

Incident types:

- Road Blockage

- Landslide

- Flash Flood

- Crack Detected

- Water Level Rise

- Other

On submission:

- Add report to local database/state

- Show it on map

- Recalculate affected location risk

- Recalculate road/village status where applicable

- Create or update alert if thresholds are crossed

Show:

"Offline captured"

or

"Synced"

as appropriate.

This demonstrates the offline-first concept without

pretending to have a full production mobile network.

============================================================

MODULE 9 — SENSOR MONITORING

============================================================

Create realistic simulated sensor streams.

Sensor types:

- Rain Gauge

- Soil Moisture

- Tiltmeter

- GNSS/ground displacement

- Water Level Gauge

Each sensor should have:

- Sensor ID

- Location

- Current value

- Unit

- Status

- Last update

- Battery/health

Example:

RG-014

Rain Gauge

142 mm/24h

CRITICAL

Last update: 2 min ago

Clearly label the overall stream:

"SIMULATED SENSOR FEED"

Values should be deterministic enough that the

screen recording behaves consistently.

============================================================

MODULE 10 — AI INSIGHTS

============================================================

Do not create fake claims such as:

"AI predicts landslide with 99.8% accuracy"

unless there is actual validated model evidence.

Instead show:

"Explainable Risk Analysis"

Example:

Risk Score: 82

Contributing factors:

Rainfall          ██████████  92

Ground Movement   █████████   86

Soil Moisture     █████████   89

Water Level       ██████      61

System interpretation:

"High rainfall combined with elevated soil moisture and

accelerating ground displacement has pushed this zone

into RED risk."

If a real ML model is later integrated, provide a separate

"ML refinement" layer.

============================================================

DATA STRATEGY

============================================================

Use a hybrid data strategy.

PRIORITY 1:

Use authentic Open Government Data where practical.

Source:

Open Government Data Platform India

https://data.gov.in/

Relevant datasets to investigate/use include:

- Rainfall data

- Soil moisture data

- Disaster/landslide/flood statistics

- River/water-resource datasets

- Relevant regional/environmental datasets

For example, data.gov.in provides an "Rainfall in India"

catalog containing historical rainfall resources from IMD,

including North East India rainfall resources.

It also provides district-level soil-moisture datasets.

Use actual dataset metadata in the application where

appropriate.

Do NOT imply that old historical data is a live sensor feed.

Label it appropriately:

"Historical reference data — OGD India / IMD"

PRIORITY 2:

Create realistic synthetic data for things that cannot

reasonably be available live during the demo:

- Sensor readings

- Ground displacement

- Citizen reports

- Road blockage events

- Alert events

- Scenario simulations

Label synthetic streams clearly.

============================================================

DATASET REQUIREMENT

============================================================

Create a local seed dataset containing approximately:

10–15 villages

10–20 road segments

10–15 sensors

10–15 alerts

10–15 citizen reports

10–15 sensor observations

5–10 historical/reference records

Cover edge cases:

1. Normal

2. Elevated

3. High risk

4. Critical

5. Sensor offline

6. Missing reading

7. Stale reading

8. Road blocked

9. Village isolated

10. False-alarm/low-confidence case

Do not generate random nonsense.

Use realistic North Eastern Indian place names,

but clearly identify synthetic demo records.

============================================================

DATA MODEL

============================================================

Create these entities:

Village

{

  id,

  name,

  district,

  state,

  latitude,

  longitude,

  population,

  riskLevel,

  connectivityStatus

}

RoadSegment

{

  id,

  fromNode,

  toNode,

  status,

  riskLevel,

  lastUpdated

}

Sensor

{

  id,

  type,

  location,

  latitude,

  longitude,

  value,

  unit,

  status,

  lastUpdated

}

RiskObservation

{

  id,

  locationId,

  rainfall,

  soilMoisture,

  groundMovement,

  waterLevel,

  waterRiseRate,

  citizenReports,

  riskScore,

  severity,

  timestamp

}

Alert

{

  id,

  severity,

  location,

  trigger,

  affectedVillages,

  recommendedAction,

  timestamp,

  status

}

CitizenReport

{

  id,

  type,

  location,

  severity,

  description,

  timestamp,

  syncStatus

}

============================================================

LOCAL DATABASE

============================================================

Use a lightweight local persistence layer.

Preferred:

SQLite

OR

IndexedDB/localStorage if the chosen frontend architecture

makes SQLite unnecessarily heavy.

The database must support:

CREATE

READ

UPDATE

DELETE

for:

- alerts

- incidents

- reports

- simulated sensor readings

Seed the database automatically when the application

starts for the first time.

The demo must continue working without an external backend.

============================================================

REALISTIC DEMO DATA

============================================================

Create realistic data representing a pilot district

in the North Eastern Region.

Use:

- Realistic district/village names

- Realistic rainfall ranges

- Realistic sensor units

- Realistic timestamps

- Realistic road conditions

- Realistic disaster terminology

But do NOT falsely represent synthetic measurements

as actual live measurements.

Use a small label:

"Demo data · Historical OGD references + simulated live feeds"

============================================================

OFFLINE-FIRST BEHAVIOUR

============================================================

The prototype should continue functioning if the network

is unavailable after initial load.

Persist:

- alerts

- reports

- scenario state

- sensor state

locally.

For citizen reports:

Status examples:

OFFLINE CAPTURED

SYNCED

PENDING SYNC

This demonstrates the intended offline-first architecture.

============================================================

REPORTS

============================================================

Create a simple Reports page.

Include:

- Active risk summary

- Alert history

- Affected villages

- Road status

- Sensor anomalies

- Response actions

Allow:

"Export Demo Report"

Generate a simple CSV or printable report.

Do not build a complex reporting engine.

============================================================

UI / UX DIRECTION

============================================================

Design language:

Government disaster-response command center.

NOT:

- Generic SaaS dashboard

- Cryptocurrency dashboard

- Neon cyberpunk UI

- Gaming UI

- Excessively futuristic AI interface

Visual priorities:

- High information density

- Clear hierarchy

- Strong map visualization

- Fast scanning

- Accessible typography

- Clear severity indicators

- Minimal animations

- Operational feel

Use:

- Deep neutral/navy interface

- White/light cards where appropriate

- Red for critical

- Orange for high

- Yellow for warning

- Blue/green for normal

Do not rely on color alone.

Always pair severity colors with:

ICON + TEXT + STATUS.

============================================================

OVERVIEW LAYOUT

============================================================

HEADER

GIRI-RAKSHA

AI-Based Early Warning & Landslide Risk Monitoring

"SIH prototype · No-login demonstration mode"

Simulated operator:

Aditi Chhetri

District Control Room Operator

LEFT SIDEBAR

Overview

Risk Map

Alerts

Incidents

Field Operations

AI Insights

Reports

Settings

MAIN AREA

Top:

6 KPI cards

Below:

Large interactive Risk Map

Right side:

Active Critical Alerts

Below:

Rainfall Trend

Risk Trend

Sensor Health

Bottom:

Village Isolation

Response Priority

============================================================

INTERACTION REQUIREMENTS

============================================================

Every major interaction must update the system.

Examples:

Click a risk zone

→ open details

Click a village

→ show risk + connectivity

Click road

→ show road condition

Trigger extreme rainfall

→ update sensors

→ update risk

→ update map

→ generate alert

→ check isolation

Block a road

→ run reachability algorithm

→ update affected villages

Submit citizen report

→ save report

→ update map

→ recalculate risk

Acknowledge alert

→ change alert status

Resolve incident

→ remove from active queue

→ preserve history

============================================================

DEMO SCENARIOS

============================================================

Provide a visible "Demo Scenarios" button.

Scenario 1:

NORMAL DAY

Expected:

Mostly BLUE/YELLOW

No critical alerts

Villages connected

Scenario 2:

HEAVY RAINFALL

Expected:

Rainfall increases

Risk increases

Some zones become YELLOW/ORANGE

Scenario 3:

LANDSLIDE WARNING

Expected:

Ground movement increases

Risk becomes ORANGE/RED

Alert created

Road becomes AT RISK

Scenario 4:

FLASH FLOOD

Expected:

Water level and rise rate increase

Flood engine triggers

Affected villages highlighted

Scenario 5:

ROAD BLOCKAGE + ISOLATION

Expected:

Road changes to BLOCKED

Reachability algorithm runs

Village becomes ISOLATED

Response priority becomes CRITICAL

============================================================

JUDGE DEMO FLOW

============================================================

The application should support this exact demonstration:

STEP 1

Open application.

Immediately show Overview.

Judge sees:

- current risk

- map

- alerts

- villages

- roads

STEP 2

Open Risk Map.

Click a RED/ORANGE zone.

Show:

- rainfall

- soil moisture

- ground movement

- risk score

- explanation

STEP 3

Open Demo Scenario.

Select:

"Extreme Rainfall"

Show system changing automatically.

STEP 4

Open Alerts.

Show newly generated RED alert.

STEP 5

Block a road.

Run connectivity detection.

Show:

Village → ISOLATED

STEP 6

Open Field Operations.

Show recommended response:

- verify site

- alert village

- prepare evacuation

- inspect road

- pre-position response team

STEP 7

Open AI Insights.

Show explainable risk factors.

The judge should understand the complete

data → intelligence → action loop.

============================================================

TRUST / HONESTY REQUIREMENTS

============================================================

This is extremely important.

NEVER claim:

- Live ISRO satellite feed if not connected

- Live IMD API if not connected

- Real government SMS if not connected

- Real physical sensors if simulated

- Production ML accuracy if not validated

- Real government deployment

- Real-time field data if synthetic

Instead display small source/status labels such as:

"OGD India reference data"

"Historical IMD dataset"

"Simulated sensor feed"

"Demo road network"

"Prototype risk engine"

"Simulated alert"

This increases credibility instead of reducing it.

============================================================

TECHNICAL STACK

============================================================

Preferred:

Frontend:

React + TypeScript

UI:

Tailwind CSS

Maps:

Leaflet + OpenStreetMap

Charts:

Recharts

Persistence:

SQLite / IndexedDB / localStorage

Data:

JSON + CSV seed files

Risk engine:

TypeScript deterministic scoring module

Graph:

BFS/DFS/Dijkstra for reachability/path checking

Architecture:

components/

pages/

data/

services/

engine/

utils/

types/

Keep the architecture simple.

Do not introduce unnecessary microservices,

Kubernetes, complex cloud infrastructure,

authentication systems, or external dependencies.

============================================================

PERFORMANCE

============================================================

The MVP must:

- Load quickly

- Work on a normal laptop

- Work without expensive APIs

- Work without GPU

- Handle the complete demo locally

- Avoid unnecessary network requests

The map and dashboard should remain responsive.

============================================================

SOURCE / DATA TRANSPARENCY

============================================================

Create a small "Data Sources" section.

Example:

OGD India

Historical rainfall/reference datasets

IMD

Meteorological reference

OpenStreetMap

Road/network demonstration data

Synthetic simulator

Sensor/alert/event data

Every source must be clearly distinguished as:

REAL REFERENCE DATA

or

SIMULATED DEMO DATA

============================================================

FINAL ACCEPTANCE TEST

============================================================

Before considering the MVP complete, verify:

[ ] App opens directly to Overview

[ ] No login exists

[ ] No authentication exists

[ ] Dashboard has realistic populated data

[ ] Map works

[ ] Risk zones work

[ ] Risk score is calculated

[ ] Landslide engine works

[ ] Flood engine works

[ ] Alerts are generated

[ ] Alerts can be acknowledged

[ ] Citizen report can be created

[ ] Sensor simulation works

[ ] Road blockage works

[ ] Village isolation is algorithmically calculated

[ ] Scenario simulator works

[ ] Data persists locally

[ ] Offline report state works

[ ] Reports can be exported

[ ] Historical/reference data is distinguished from simulated data

[ ] No fake claims of live government integrations

[ ] No empty placeholder sections

[ ] No broken buttons

[ ] No console errors

[ ] Demo can be completed in under 3 minutes

============================================================

FINAL PRODUCT GOAL

============================================================

The finished MVP should make a judge think:

"I can see exactly how this system would operate."

The prototype must demonstrate:

DATA

↓

RISK ANALYSIS

↓

GIS VISUALIZATION

↓

EARLY WARNING

↓

ALERT CASCADE

↓

ROAD CONNECTIVITY

↓

VILLAGE ISOLATION

↓

FIELD ACTION

Do not optimize for the number of features.

Optimize for:

REALISM

CLARITY

EXPLAINABILITY

WORKING INTERACTIONS

DEMO RELIABILITY

HONEST REPRESENTATION OF WHAT IS BUILT

This is a functional SIH MVP, not a static UI mockup.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://giri-raksha-guardian.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/62fa26d7-e093-4184-a19f-d5ce0572c87a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
