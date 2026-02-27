import pandas as pd
from app.services.graph_service import get_db

class IngestionService:
    def __init__(self):
        self.db = get_db()

    def ingest_dataframes(self, 
                          df_taxpayer: pd.DataFrame, 
                          df_invoice: pd.DataFrame, 
                          df_irn: pd.DataFrame, 
                          df_gstr1: pd.DataFrame, 
                          df_gstr2b: pd.DataFrame, 
                          df_gstr3b: pd.DataFrame, 
                          df_ewaybill: pd.DataFrame):
        self.db.clear()

        # Ingest Taxpayers
        for _, row in df_taxpayer.iterrows():
            gstin = str(row.get('gstin'))
            self.db.add_node(gstin, "Taxpayer", {"name": row.get('name')})

        # Ingest Invoices
        for _, row in df_invoice.iterrows():
            inv_id = str(row.get('invoice_number'))
            buyer = str(row.get('buyer_gstin'))
            seller = str(row.get('seller_gstin'))
            
            self.db.add_node(inv_id, "Invoice", {
                "amount": float(row.get('amount', 0)),
                "tax_amount": float(row.get('tax_amount', 0)),
                "date": str(row.get('date'))
            })
            
            self.db.add_edge(seller, inv_id, "ISSUES")
            self.db.add_edge(buyer, inv_id, "RECEIVES")

        # Ingest IRN
        for _, row in df_irn.iterrows():
            irn_val = str(row.get('irn'))
            inv_id = str(row.get('invoice_number'))
            self.db.add_node(irn_val, "IRN", {"date": str(row.get('generated_date'))})
            self.db.add_edge(inv_id, irn_val, "HAS_IRN")

        # Ingest GSTR1
        for i, row in df_gstr1.iterrows():
            inv_id = str(row.get('invoice_number'))
            g1_node = f"GSTR1_{inv_id}"
            self.db.add_node(g1_node, "GSTR1", {
                "tax_paid": float(row.get('tax_paid', 0)),
                "date": str(row.get('reported_date'))
            })
            self.db.add_edge(inv_id, g1_node, "REPORTED_IN")

        # Ingest GSTR2B
        for i, row in df_gstr2b.iterrows():
            inv_id = str(row.get('invoice_number'))
            g2b_node = f"GSTR2B_{inv_id}"
            self.db.add_node(g2b_node, "GSTR2B", {
                "itc_claimed": float(row.get('itc_claimed', 0)),
                "appears": bool(row.get('appears_in_2b', False))
            })
            self.db.add_edge(inv_id, g2b_node, "CLAIMED_IN")

        # Ingest GSTR3B
        for i, row in df_gstr3b.iterrows():
            gstin = str(row.get('gstin'))
            period = str(row.get('period'))
            g3b_node = f"GSTR3B_{gstin}_{period}"
            self.db.add_node(g3b_node, "GSTR3B", {
                "total_tax_paid": float(row.get('total_tax_paid', 0)),
                "period": period
            })
            self.db.add_edge(gstin, g3b_node, "FILED")

        # Ingest EWayBill
        for _, row in df_ewaybill.iterrows():
            ewb_no = str(row.get('eway_bill_no'))
            inv_id = str(row.get('invoice_number'))
            self.db.add_node(ewb_no, "EWayBill", {"validity": str(row.get('validity'))})
            self.db.add_edge(inv_id, ewb_no, "LINKED_TO")

        return {"status": "success", "nodes": self.db.g.number_of_nodes(), "edges": self.db.g.number_of_edges()}

ingestion_service = IngestionService()
