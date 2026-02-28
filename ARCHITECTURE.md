# GSTify - Intelligent GST Reconciliation Engine
## System & Solution Architecture

This document outlines the high-level system architecture and data flow for the GSTify platform.

### 🏗️ High-Level System Architecture Diagram

```mermaid
graph TD
    %% Define Styles
    classDef frontend fill:#3b82f6,stroke:#1e3a8a,stroke-width:2px,color:#fff;
    classDef backend fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef data fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff;
    classDef graphStyle fill:#8b5cf6,stroke:#4c1d95,stroke-width:2px,color:#fff;

    %% Client Layer (Frontend)
    subgraph Client["🖥️ Client Layer (Frontend Application)"]
        UI["React Dashboard UI"]:::frontend
        State["Zustand State Management"]:::frontend
        D3["D3.js Force-Directed Graph"]:::frontend
        
        UI <--> State
        State <--> D3
    end

    %% API Layer & Core Logic (Backend)
    subgraph Application["⚙️ Application Layer (Backend API & Engine)"]
        API["FastAPI REST Endpoints"]:::backend
        Auth["Validation & Routing"]:::backend
        Pandas["Pandas Data Processing"]:::backend
        
        API --> Auth
        Auth --> Pandas
        
        %% Graph Engine internally integrated
        subgraph GraphEngine["🧠 In-Memory Graph Engine"]
            NX["NetworkX Graph Processor"]:::graphStyle
            Rules["Reconciliation & Risk Rules"]:::graphStyle
            
            NX <--> Rules
        end
        
        Pandas --> NX
    end

    %% Data Layer
    subgraph DataLayer["💾 Data Layer (Ingestion)"]
        MockScript["Mock Data Generator (Python)"]:::data
        Excel["Excel/CSV GST Data"]:::data
        
        MockScript --> Excel
    end

    %% Connections
    Excel -->|Ingestion via API| Pandas
    UI <-->|HTTP GET/POST JSON| API
    D3 <-->|Graph Nodes & Links| API
```

---

### 📝 Solution Architecture Breakdown

The GSTify platform follows a **decoupled Client-Server architecture** with a specialized **In-Memory Graph Processing Engine** for advanced analytics.

#### 1. Presentation / Client Layer (Frontend)
*This is what the user interacts with.*
* **Framework:** React + TypeScript (Packaged with Vite for fast HMR and optimized builds).
* **Styling:** Tailwind CSS for a responsive, premium, and dark enterprise theme.
* **State Management:** Zustand is used to manage global dashboard state (e.g., selected invoices, loaded graph data, risk metrics) efficiently.
* **Visualization Engine:** D3.js is tightly integrated into React components to render complex, interactive, multi-hop force-directed knowledge graphs. It visually distinguishes valid reconciliation chains (green/solid) from broken links or tax anomalies (red/dashed).

#### 2. Application & API Layer (Backend)
*The bridge between the user interface and the core logic.*
* **Framework:** FastAPI (Python). Chosen for its high performance, automatic OpenAPI documentation, and asynchronous request handling capabilities.
* **Data Processing:** Pandas is utilized to parse, clean, and structure the tabular mock data (Excel/CSV files representing e-Way Bills, GSTR-1, GSTR-2B, GSTR-3B).
* **Endpoints:** Exposes RESTful JSON endpoints for the frontend to ingest data, fetch graph topologies, retrieve specific invoice audit trails, and calculate aggregate ITC compliance metrics.

#### 3. Core Engine Layer (Graph Intelligence)
*The "brain" of the platform that solves the core problem.*
* **Technology:** NetworkX (Python library for structural network analysis).
* **Mechanism:** Rather than using a heavy, standard relational database (like PostgreSQL) for complex JOINs, the backend constructs an **In-Memory Knowledge Graph** using NetworkX to map interconnected entities (Vendors ↔ Invoices ↔ IRNs ↔ Tax Returns).
* **Reconciliation Logic:** Traverses the graph edges (multi-hop) to validate complete tax-payment chains. It applies rule-based algorithms to flag missing nodes and assigns predictive risk scores to vendors based on historical graph anomalies.

#### 4. Data Layer (Ingestion)
*The foundation of the information.*
* Tabular mock data representing real-world GST silos is dynamically generated via a local Python script (`generate_mock_data.py`). 
* This provides the baseline nodes and edges (Buyers, Sellers, Invoices, IRNs) sent to the backend for graph construction during the demo.

---

### 🚀 Key Architectural Advantages

1. **Graph vs. Relational Advantage:** Traditional GST reconciliation uses flat SQL tables, requiring slow and complex `JOIN` operations. By utilizing a Graph architecture (NetworkX/D3.js), GSTify traverses these relationships naturally as "edges," making deep anomaly and fraud detection much faster.
2. **Stateless Backend / In-Memory Speed:** The architecture builds the graph in-memory upon data upload. This ensures rapid deployment, zero containerization overhead, and lightning-fast traversal speeds for demonstrations.
3. **Decoupled System:** The clear separation between the React Vite frontend and FastAPI backend via REST APIs means the system is highly scalable. NetworkX could easily be swapped out for a persistent Graph Database (like Neo4j) without rewriting the frontend.
