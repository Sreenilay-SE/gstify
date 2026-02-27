from fastapi import APIRouter, UploadFile, File
import pandas as pd
from typing import List
import io
import os
from app.services.ingestion_service import ingestion_service
from app.services.reconciliation_service import reconciliation_service
from app.services.graph_service import get_db

router = APIRouter()
db = get_db()

@router.post("/ingest-mock")
async def ingest_mock_data():
    base_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'data', 'mock_files'))
    try:
        df_taxpayer = pd.read_excel(os.path.join(base_path, 'Taxpayer.xlsx'))
        df_invoice = pd.read_excel(os.path.join(base_path, 'Invoice.xlsx'))
        df_irn = pd.read_excel(os.path.join(base_path, 'IRN.xlsx'))
        df_gstr1 = pd.read_excel(os.path.join(base_path, 'GSTR1.xlsx'))
        df_gstr2b = pd.read_excel(os.path.join(base_path, 'GSTR2B.xlsx'))
        df_gstr3b = pd.read_excel(os.path.join(base_path, 'GSTR3B.xlsx'))
        df_ewaybill = pd.read_excel(os.path.join(base_path, 'EWayBill.xlsx'))
        
        result = ingestion_service.ingest_dataframes(
            df_taxpayer, df_invoice, df_irn, df_gstr1, df_gstr2b, df_gstr3b, df_ewaybill
        )
        return {"message": "Mock data ingested successfully", "stats": result}
    except Exception as e:
        return {"error": str(e)}

@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    try:
        dataframes = {}
        for file in files:
            content = await file.read()
            df = pd.read_excel(io.BytesIO(content))
            name = file.filename.split('.')[0].lower()
            dataframes[name] = df
            
        result = ingestion_service.ingest_dataframes(
            dataframes.get('taxpayer', pd.DataFrame()), 
            dataframes.get('invoice', pd.DataFrame()), 
            dataframes.get('irn', pd.DataFrame()), 
            dataframes.get('gstr1', pd.DataFrame()), 
            dataframes.get('gstr2b', pd.DataFrame()), 
            dataframes.get('gstr3b', pd.DataFrame()), 
            dataframes.get('ewaybill', pd.DataFrame())
        )
        return {"message": "Files uploaded and ingested successfully", "stats": result}
    except Exception as e:
        return {"error": str(e)}

@router.get("/graph")
async def get_graph():
    return db.get_graph_data_for_viz()

@router.get("/reconcile")
async def reconcile_all():
    invoices = [n for n, attr in db.g.nodes(data=True) if attr.get('label') == 'Invoice']
    results = []
    total_leakage = 0
    critical_count = 0
    
    for inv in invoices:
        res = reconciliation_service.reconcile_invoice(inv)
        results.append(res)
        total_leakage += res['potential_leakage']
        if res['risk_level'] == 'Critical':
            critical_count += 1
            
    summary = {
        "total_invoices": len(invoices),
        "total_mismatches": sum(1 for r in results if r['validation_status'] == 'Flagged'),
        "critical_mismatches": critical_count,
        "total_potential_leakage": total_leakage
    }
    
    return {"summary": summary, "details": results}

@router.get("/vendors")
async def vendor_compliance_stats():
    # Simple predictive compliance score
    taxpayers = [n for n, attr in db.g.nodes(data=True) if attr.get('label') == 'Taxpayer']
    invoices = [n for n, attr in db.g.nodes(data=True) if attr.get('label') == 'Invoice']
    
    vendor_stats = []
    
    for tp in taxpayers:
        # Get invoices where this taxpayer is the seller
        vendor_node = db.get_node(tp)
        issued_invoices = [v for u, v, d in db.g.out_edges(tp, data=True) if d.get('relationship') == 'ISSUES']
        
        total_inv = len(issued_invoices)
        if total_inv == 0:
            continue
            
        mismatches_caused = 0
        for inv in issued_invoices:
            res = reconciliation_service.reconcile_invoice(inv)
            if res['validation_status'] == 'Flagged':
                mismatches_caused += 1
                
        compliance_score = max(0, 100 - (mismatches_caused / total_inv) * 100)
        
        vendor_stats.append({
            "gstin": tp,
            "name": vendor_node.get('name', 'Unknown'),
            "invoices_issued": total_inv,
            "mismatches": mismatches_caused,
            "compliance_score": compliance_score,
            "risk_flag": "High Risk" if compliance_score < 50 else "Medium Risk" if compliance_score < 80 else "Low Risk"
        })
        
    return vendor_stats
