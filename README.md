# GSTify - Intelligent GST Reconciliation Engine

A production-grade, demo-ready full-stack web application designed for a FinTech hackathon showcase. GSTify attacks India's GST ITC leakage problem using Knowledge Graphs.

## Problem Statement
Current GST reconciliation relies on simple flat-table comparisons. This misses long interconnected chains like: Buyer → Invoice → IRN → Seller → GSTR-1 → GSTR-2B → GSTR-3B → e-Way Bill. Broken links in these chains lead to fake Input Tax Credit (ITC) claims and massive revenue loss.

## The GSTify Solution
Transforming siloed Excel data into a **Knowledge Graph**, enabling multi-hop traversals to validate full invoice-to-tax-payment chains.
- **Valid Chains**: Visualized as green/solid.
- **Broken Links**: Detected instantly, classified by risk score (e.g., Fake IRN, GSTR-1 vs 3B mismatch).
- **Predictive Risk**: Scores vendor compliance based on historical graph patterns.

## Tech Stack
- **Backend**: Python, FastAPI, Pandas
- **Graph Engine**: NetworkX (used as a fallback for pure in-memory demo simplicity without needing Docker/Neo4j).
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Zustand
- **Visualization**: D3.js (Interactive Force-directed Graph)

## How to Run

### Backend
1. Open terminal in the `backend` directory.
2. Provide a virtual environment and install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the mock data generation script:
   ```bash
   python generate_mock_data.py
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *Swagger Docs available at: http://localhost:8000/docs*

### Frontend
1. Open a new terminal in the `frontend` directory.
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:5173` in your browser.

## Using the Demo
- Once the frontend loads, click the **"Load Demo Data"** button in the top right corner.
- This ingests the Excel mock files generated into the graph engine.
- The dashboard will populate with ITC Risk Cards, Vendor Compliance tables, and the interactive D3.js Graph visualization. 
- Click on any blue `Invoice` node in the Knowledge Graph to reveal its **Intelligent Audit Trail** on the right side.
