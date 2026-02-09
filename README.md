
A production‑ready backend service built with **NestJS + PostgreSQL**, designed to ingest high‑frequency telemetry from EVs and Smart Meters, correlate the data, and expose fast analytical insights.

This project is optimized for **write‑heavy ingestion** (millions of records/day) and **read‑heavy analytics**, following real‑world fleet‑scale constraints.

---

## Table of Contents

1. Overview
2. Architecture & Design Decisions
3. Tech Stack
4. Data Model & Strategy
5. API Reference
6. Running the Project (Docker)
7. Analytics Logic
8. Performance & Scalability
9. Assumptions & Trade‑offs

---

## 1. Overview

Fleet operators receive **two independent telemetry streams every 60 seconds**:

* **Smart Meter (AC / Grid Side)** → energy consumed from the grid
* **Vehicle / Charger (DC Side)** → energy delivered to the battery

Because AC → DC conversion is lossy, the system continuously computes **charging efficiency** and flags performance degradation.

This service:

* Ingests polymorphic telemetry
* Stores both *live* and *historical* data efficiently
* Exposes a fast **24‑hour performance analytics API**

---

## 2. Architecture & Design Decisions

This system is designed specifically to handle **high-frequency, high-volume telemetry ingestion (14.4 million+ records per day)** while still supporting fast analytical queries.

The two core challenges addressed are:

1. **Correlating independent data streams (Meter & Vehicle)**
2. **Scaling writes and reads without degrading performance**

---

### 2.1 Data Correlation Strategy

The platform receives two independent streams every 60 seconds:

* **Meter Stream (AC / Grid Side)**
* **Vehicle Stream (DC / Battery Side)**

These streams are *not guaranteed to arrive at the same time* and must be correlated logically rather than transactionally.

#### Correlation Key

* `vehicleId` and `meterId` are treated as a **shared logical identifier**
* Correlation is performed **at query time**, not during ingestion

This avoids tight coupling, reduces ingestion latency, and allows the system to remain resilient to delayed or missing packets.

#### Why Not Join During Ingestion?

* Would introduce write contention
* Would require cross-stream synchronization
* Would significantly reduce ingestion throughput

Instead, correlation happens only when analytics are requested.

---

### 2.2 Handling 14.4 Million Records per Day

**Scale Calculation**

```
10,000 devices × 2 streams × 60 minutes × 24 hours
≈ 14.4 million records/day
```

To handle this scale, the system strictly separates **write paths** and **read paths**.

#### Historical (Cold) Path — INSERT ONLY

* Every telemetry packet is appended to history tables
* No updates or deletes
* Sequential writes → optimal for PostgreSQL
* Provides a full audit trail

This guarantees sustained high write throughput even under load spikes.

#### Live (Hot) Path — UPSERT

* Maintains only the latest known state per device
* Enables instant dashboard reads
* Prevents scanning millions of rows for "current status"

---

### 2.3 Read-Optimized Analytics

Analytics queries are:

* **Time-bounded (last 24 hours)**
* **Indexed by (deviceId, timestamp)**
* **Aggregate-only (SUM, AVG)**

This ensures:

* No full table scans
* Predictable query latency
* Safe performance even as history tables grow to billions of rows

---

### 2.4 Why This Architecture Works

| Problem               | Solution                   |
| --------------------- | -------------------------- |
| High write volume     | Append-only history tables |
| Fast dashboards       | Live UPSERT tables         |
| Late/missing packets  | Loose correlation model    |
| Large analytics scans | Time-windowed queries      |
| Long-term growth      | Partition-ready schema     |

---

## 3. Tech Stack

* **Backend:** NestJS (TypeScript)
* **Database:** PostgreSQL
* **ORM:** Prisma
* **Containerization:** Docker & Docker Compose
* **API Style:** REST

---

## 4. Data Model & Strategy

### Hot vs Cold Storage

| Layer          | Purpose                                  | Strategy    |
| -------------- | ---------------------------------------- | ----------- |
| Live Tables    | Current status (SoC, voltage, last seen) | UPSERT      |
| History Tables | Long‑term analytics & audit              | INSERT‑only |

### Why This Matters

At scale (10,000 devices × every minute):

* ~14.4 million records/day
* Scanning history tables for "latest state" is too slow

So we **never query history for live data**.

---

## 5. API Reference

### 5.1 Ingestion API

**Endpoint**

```
POST /v1/ingest
```

**Description**
Polymorphic ingestion endpoint that accepts both **VEHICLE** and **METER** telemetry.

---

#### VEHICLE Payload

```json
{
  "type": "VEHICLE",
  "payload": {
    "vehicleId": "V1001",
    "soc": 74,
    "kwhDeliveredDc": 10,
    "batteryTemp": 36.5,
    "timestamp": "2026-02-09T10:00:00Z"
  }
}
```

**What Happens Internally**

* Validate payload shape
* Insert into `vehicle_telemetry_history`
* Upsert into `vehicle_live_status`

---

#### METER Payload

```json
{
  "type": "METER",
  "payload": {
    "meterId": "V1001",
    "kwhConsumedAc": 18,
    "voltage": 230,
    "timestamp": "2026-02-09T10:00:00Z"
  }
}
```

**What Happens Internally**

* Validate payload shape
* Insert into `meter_telemetry_history`
* Upsert into `meter_live_status`

---

### 5.2 Analytics API

**Endpoint**

```
GET /v1/analytics/performance/:vehicleId
```

**Example**

```
GET /v1/analytics/performance/V1001
```

**Response**

```json
{
  "vehicleId": "V1001",
  "period": "last_24_hours",
  "totalKwhConsumedAc": 180,
  "totalKwhDeliveredDc": 150,
  "efficiencyRatio": 0.83,
  "averageBatteryTemp": 35.9
}
```

---

## 6. Running the Project (Docker)

### Prerequisites

* Docker
* Docker Compose

### Start the System

```bash
docker compose up --build
```

### Services Exposed

| Service    | URL                                            |
| ---------- | ---------------------------------------------- |
| API        | [http://localhost:3000](http://localhost:3000) |
| PostgreSQL | localhost:5432                                 |

---

## 7. Analytics Logic

### 24‑Hour Performance Calculation

For a given `vehicleId`:

* Filter telemetry by **NOW() - 24 hours**
* Aggregate AC from meter history
* Aggregate DC & temperature from vehicle history

**Efficiency Formula**

```
Efficiency = Total DC Delivered / Total AC Consumed
```

⚠️ Efficiency < **0.85** indicates potential hardware or conversion issues.

---

## 8. Performance & Scalability

### Why This Scales

* No updates on history tables (sequential writes only)
* Indexed `(vehicleId, timestamp)` queries
* Analytics queries are time‑bounded
* Live dashboards never touch large datasets

### Future Improvements

* Partition history tables by day
* Add Redis for hot analytics caching
* Async ingestion via Kafka
* Background rollups for weekly/monthly stats

---

## 9. Assumptions & Trade‑offs

* Meter ID maps 1‑to‑1 with Vehicle ID (simplified correlation)
* Analytics window limited to 24 hours
* Fault detection is informational, not alerting

---

## Final Notes

This system is designed to behave like **real fleet‑scale telemetry platforms** used in EV charging, energy, and IoT domains — prioritizing correctness, performance, and long‑term scalability.
# ev-engine
# ev-engine
# ev-engine
