This specification is designed for a developer or AI agent to build a high-performance, modular developer dashboard using **React** and **Ink**.

---

# **Project Specification: localdash**

**Tagline:** The single-pane-of-glass TUI for local infrastructure.
**Tech Stack:** Node.js, TypeScript, React, Ink.

## **1. Core Architecture**

`localdash` is a "pluggable" dashboard. It should not be a monolithic script but a collection of **Provider Modules** coordinated by a central layout engine.

* **Config-Driven:** All resources are defined in a `localdash.json` or `localdash.yaml`.
* **Polling-Based:** Each module manages its own async polling interval (default 2s) to prevent a single slow service from locking the UI.
* **Layout:** A responsive grid that adjusts based on terminal width.

---

## **2. Module Specifications**

### **A. PostgreSQL Module**

* **Probe:** `pg` client.
* **Primary Metrics:** Connection count, active vs. idle, and current TPS.
* **Visuals:** Color-coded status (Green = Connected, Red = Refused).

### **B. DuckDB Module**

* **Probe:** `duckdb` node bindings.
* **Primary Metrics:** Database file size, memory usage, and "Last Query" timestamp.
* **Use Case:** Monitoring local analytical datasets or temporary Parquet/CSV tables.

### **C. Redis Module**

* **Probe:** `ioredis`.
* **Primary Metrics:** Total keys, memory fragmentation ratio, and connected clients.
* **Visuals:** Sparkline (if possible) for memory growth.

### **D. LocalStack Module**

* **Probe:** Fetch from `localhost:4566/_localstack/health`.
* **Primary Metrics:** Status of S3, DynamoDB, SQS, and Lambda.
* **Visuals:** A summary table showing which AWS services are "running" vs. "starting."

### **E. Custom Server Monitor (Process/Port)**

* **Probe:** `ps-list` (for PID info) and `is-port-reachable` (for network health).
* **Primary Metrics:** CPU usage, RSS Memory, binary execution path, and port "Listen" status.

---

## **3. Configuration Example (`localdash.json`)**

The tool must be able to hot-reload when this file is saved.

```json
{
  "services": [
    { "id": "pg-main", "type": "postgres", "url": "postgres://localhost:5432" },
    { "id": "local-aws", "type": "localstack", "endpoint": "http://localhost:4566" },
    { "id": "cache", "type": "redis", "port": 6379 },
    { "id": "analytics", "type": "duckdb", "path": "./dev.db" },
    { "id": "api-srv", "type": "process", "bin": "node", "port": 8080 }
  ]
}

```

---

## **4. Developer Implementation Roadmap**

1. **Phase 1: The Core.** Setup the Ink environment with a `ConfigContext` that watches the JSON file.
2. **Phase 2: The Grid.** Build a `<Dashboard>` component that maps the JSON `services` array to specific `<Widget>` components.
3. **Phase 3: The Hooks.** Create a `useServiceProber(config)` hook that handles the `setInterval` and error handling.
4. **Phase 4: Styling.** Implement `ink-box` borders and `lucide-node` icons for that "high-end" CLI feel.

---

## **5. Key Success Metrics for the Programmer**

* **Zero Crash Policy:** If a database is down, the widget shows "🔴 Offline"—the app must never throw an unhandled exception.
* **Efficiency:** The tool should consume < 1% CPU when minimized.
* **Portability:** It should run via `npx localdash` without needing global dependencies.

**Would you like me to generate the foundational `App.tsx` file for the PostgreSQL and Process modules to get the code started?**


This approach makes **localdash** feel more like a "TUI Dashboard Framework" rather than just a static tool. By separating the **Layout Engine**, **Modules** (the data source), and **Widgets** (the visual representation), you allow for high levels of customization without rewriting the core logic.

---

## **1. The Component Hierarchy**

To keep the code clean for a React/Ink implementation, the architecture should follow this structure:

* **Layout Engine:** Handles the terminal window resizing and distributes space based on the user's `grid`, `horizontal`, or `vertical` preference.
* **Module Instance:** An isolated logical unit (e.g., "Main Postgres") that handles data fetching and state management.
* **Widgets:** The "dumb" visual components that receive data and render it using Sparklines, Bar Charts, or Status Text.

---

## **2. Visual Widget Types**

To make the TUI look "nice" and professional, the developer should implement a standard library of UI primitives:

| Widget Type | Best For... | Visual Element |
| --- | --- | --- |
| **Value & Label** | Ports, PID, App Version | Bold text with a colored status icon. |
| **Sparkline** | CPU/Mem over time, TPS | A 1-line high graph showing historical trends. |
| **Status Bar** | Disk use, Connection pool | A horizontal bar `[====----]` showing percentage. |
| **Activity Log** | S3 events, Redis commands | A scrolling 3-line tail of recent activity. |

---

## **3. Example Configuration (JSON)**

Here is how a user would define a custom layout with specific widgets:

```json
{
  "layout": "grid",
  "columns": 2,
  "instances": [
    {
      "id": "db-stats",
      "module": "postgresql",
      "widgets": [
        { "type": "value", "field": "connections", "label": "Conns" },
        { "type": "sparkline", "field": "tps", "label": "TPS" }
      ]
    },
    {
      "id": "localstack-s3",
      "module": "localstack",
      "services": ["s3"],
      "widgets": [
        { "type": "bar", "field": "storage_used", "label": "S3 Size" }
      ]
    }
  ]
}

```

---

## **4. Technical Implementation Detail**

For the **Sparklines** and **Bar Charts**, the developer doesn't need to reinvent the wheel. Since this is an Ink app:

* **Ink-Chart:** Can be used for more complex graphs.
* **Braille Patterns:** For high-resolution sparklines in a tiny space (using characters like `⡠⠑⠂`), the `sparkly` or `asciichart` packages work perfectly with Node/Ink.

---

## **5. Next Step for the Agent/Programmer**

The first "real" task for the builder is to create the **Abstract Module Class**. This class should:

1. Accept a generic `config` object.
2. Expose a standardized `data` object that the Widgets can subscribe to.
3. Handle "flaky" local environments (e.g., if the user turns off LocalStack, the module should enter a "Reconnecting" state gracefully).

