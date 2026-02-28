import hashlib
import json
from app.services.graph_service import get_db

class ReconciliationService:
    def __init__(self):
        self.db = get_db()

    def reconcile_invoice(self, invoice_id: str, buyer_gstin: str = None):
        if not self.db.g.has_node(invoice_id):
            return {"status": "error", "message": "Invoice not found in graph."}

        inv_data = self.db.get_node(invoice_id)
        
        # Traverse relationships
        edges = list(self.db.g.edges(invoice_id, data=True)) + list(self.db.g.in_edges(invoice_id, data=True))
        
        irn = None
        gstr1 = None
        gstr2b = None
        ewaybill = None
        seller = None
        buyer = None
        
        for u, v, data in edges:
            rel = data.get('relationship')
            if rel == "HAS_IRN" and u == invoice_id:
                irn = self.db.get_node(v)
            elif rel == "REPORTED_IN" and u == invoice_id:
                gstr1 = self.db.get_node(v)
            elif rel == "CLAIMED_IN" and u == invoice_id:
                gstr2b = self.db.get_node(v)
            elif rel == "LINKED_TO" and u == invoice_id:
                ewaybill = self.db.get_node(v)
            elif rel == "ISSUES" and v == invoice_id:
                seller = u
            elif rel == "RECEIVES" and v == invoice_id:
                buyer = u

        gstr3b = None
        # Get seller GSTR3B (simplified to get any filed doc for demo)
        if seller:
            seller_edges = list(self.db.g.edges(seller, data=True))
            for su, sv, sdata in seller_edges:
                if sdata.get('relationship') == "FILED":
                    gstr3b = self.db.get_node(sv) # Just take the first one found

        # Risk Analysis Logic
        risk_score = 0
        mismatches = []
        explanation = []
        
        tax_amount = inv_data.get('tax_amount', 0)
        
        if not irn or irn.get('id', '').startswith("INVALID"):
            mismatches.append("FAKE_IRN")
            explanation.append("The IRN for this invoice is missing or invalid.")
            risk_score += 30

        if not gstr1:
            mismatches.append("MISSING_GSTR1")
            explanation.append("Seller has not reported this invoice in GSTR-1.")
            risk_score += 40
        else:
            reported_tax = gstr1.get('tax_paid', 0)
            if reported_tax < tax_amount:
                mismatches.append("GSTR1_SHORT_REPORTED")
                explanation.append(f"Seller reported lower tax (₹{reported_tax}) than actual invoice tax (₹{tax_amount}).")
                risk_score += 20

        if gstr2b:
            claimed = gstr2b.get('itc_claimed', 0)
            if claimed > (gstr1.get('tax_paid', 0) if gstr1 else 0):
                mismatches.append("EXCESS_ITC_CLAIMED")
                explanation.append(f"Buyer claimed excessive ITC (₹{claimed}) compared to reported tax.")
                risk_score += 30

        if not gstr3b or gstr3b.get('total_tax_paid', 0) == 0:
            mismatches.append("TAX_NOT_DEPOSITED")
            explanation.append("Seller filed GSTR-3B but no tax was paid/deposited to the government.")
            risk_score += 50
            
        if not ewaybill or ewaybill.get('validity') != 'Valid':
            mismatches.append("INVALID_EWAYBILL")
            explanation.append("E-Way Bill is absent or expired, indicating goods movement anomaly.")
            risk_score += 15

        risk_level = "Low"
        if risk_score > 60:
            risk_level = "Critical"
        elif risk_score > 30:
            risk_level = "High"
        elif risk_score > 10:
            risk_level = "Medium"

        if not mismatches:
            explanation.append("Full invoice-to-tax-payment chain validated successfully. Green status.")

        result_dict = {
            "invoice_id": invoice_id,
            "validation_status": "Valid" if not mismatches else "Flagged",
            "mismatches": mismatches,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "explanation": " ".join(explanation),
            "potential_leakage": tax_amount if risk_score > 30 else 0
        }
        
        # Create an immutable Blockchain-style hash for the audit trail
        hash_string = json.dumps(result_dict, sort_keys=True).encode('utf-8')
        blockchain_hash = hashlib.sha256(hash_string).hexdigest()
        result_dict["blockchain_hash"] = f"0x{blockchain_hash}"
        
        return result_dict

reconciliation_service = ReconciliationService()
