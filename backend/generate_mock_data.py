import pandas as pd
import os
import random
from datetime import datetime, timedelta

def generate_mock_data():
    output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data', 'mock_files'))
    os.makedirs(output_dir, exist_ok=True)
    
    # Taxpayer Data
    taxpayers = [
        {"gstin": "27AAACA1234A1Z1", "name": "Tech Corp India", "registration_date": "2018-01-15", "type": "Regular"},
        {"gstin": "29BBBCB5678B2Z2", "name": "Global Supplies Ltd", "registration_date": "2019-03-22", "type": "Regular"},
        {"gstin": "07CCCC7890C3Z3", "name": "Delhi Traders", "registration_date": "2020-07-11", "type": "Regular"},
        {"gstin": "33DDDD1111D4Z4", "name": "Chennai Manufacturing", "registration_date": "2017-11-05", "type": "Regular"}
    ]
    pd.DataFrame(taxpayers).to_excel(os.path.join(output_dir, "Taxpayer.xlsx"), index=False)

    # Invoices (Valid chain, missing GSTR1, mismatch amount, missing IRN)
    invoices = []
    base_date = datetime(2023, 10, 1)
    
    # 1. Perfect Invoice
    invoices.append({"invoice_number": "INV-1001", "date": (base_date).strftime("%Y-%m-%d"), "amount": 100000, "tax_amount": 18000, "buyer_gstin": "29BBBCB5678B2Z2", "seller_gstin": "27AAACA1234A1Z1"})
    # 2. Breaks at GSTR-3B (Seller files GSTR1 but doesn't pay 3B)
    invoices.append({"invoice_number": "INV-1002", "date": (base_date + timedelta(days=2)).strftime("%Y-%m-%d"), "amount": 50000, "tax_amount": 9000, "buyer_gstin": "07CCCC7890C3Z3", "seller_gstin": "27AAACA1234A1Z1"})
    # 3. Mismatch in claimed ITC (Buyer claims more in 2B/3B than 1)
    invoices.append({"invoice_number": "INV-1003", "date": (base_date + timedelta(days=5)).strftime("%Y-%m-%d"), "amount": 200000, "tax_amount": 36000, "buyer_gstin": "33DDDD1111D4Z4", "seller_gstin": "29BBBCB5678B2Z2"})
    # 4. Fake IRN / E-Way Bill missing
    invoices.append({"invoice_number": "INV-1004", "date": (base_date + timedelta(days=10)).strftime("%Y-%m-%d"), "amount": 75000, "tax_amount": 13500, "buyer_gstin": "27AAACA1234A1Z1", "seller_gstin": "07CCCC7890C3Z3"})
    
    pd.DataFrame(invoices).to_excel(os.path.join(output_dir, "Invoice.xlsx"), index=False)

    # IRN - all have IRN except maybe one missing / fake
    irns = [
        {"irn": "IRN" + str(random.randint(100000, 999999)), "invoice_number": "INV-1001", "generated_date": (base_date).strftime("%Y-%m-%d")},
        {"irn": "IRN" + str(random.randint(100000, 999999)), "invoice_number": "INV-1002", "generated_date": (base_date + timedelta(days=2)).strftime("%Y-%m-%d")},
        {"irn": "IRN" + str(random.randint(100000, 999999)), "invoice_number": "INV-1003", "generated_date": (base_date + timedelta(days=5)).strftime("%Y-%m-%d")},
        {"irn": "INVALID_IRN_FAKE", "invoice_number": "INV-1004", "generated_date": (base_date + timedelta(days=10)).strftime("%Y-%m-%d")}
    ]
    pd.DataFrame(irns).to_excel(os.path.join(output_dir, "IRN.xlsx"), index=False)

    # GSTR1 (Seller reports)
    gstr1 = [
        {"gstin": "27AAACA1234A1Z1", "invoice_number": "INV-1001", "reported_date": "2023-11-10", "tax_paid": 18000}, # Perfect
        {"gstin": "27AAACA1234A1Z1", "invoice_number": "INV-1002", "reported_date": "2023-11-10", "tax_paid": 9000},  # But 3B will be missing/low
        {"gstin": "29BBBCB5678B2Z2", "invoice_number": "INV-1003", "reported_date": "2023-11-10", "tax_paid": 18000}, # Reported half tax!
        # INV-1004 seller 07CCCC7890C3Z3 forgot to file GSTR-1
    ]
    pd.DataFrame(gstr1).to_excel(os.path.join(output_dir, "GSTR1.xlsx"), index=False)

    # GSTR2B (Buyer gets auto-populated)
    gstr2b = [
        {"gstin": "29BBBCB5678B2Z2", "invoice_number": "INV-1001", "appears_in_2b": True, "itc_claimed": 18000},
        {"gstin": "07CCCC7890C3Z3", "invoice_number": "INV-1002", "appears_in_2b": True, "itc_claimed": 9000},
        {"gstin": "33DDDD1111D4Z4", "invoice_number": "INV-1003", "appears_in_2b": True, "itc_claimed": 36000}, # Claimed full even if 18k reported!
        {"gstin": "27AAACA1234A1Z1", "invoice_number": "INV-1004", "appears_in_2b": False, "itc_claimed": 13500} # Claimed even if missing in 2b
    ]
    pd.DataFrame(gstr2b).to_excel(os.path.join(output_dir, "GSTR2B.xlsx"), index=False)

    # GSTR3B (Summary returns filed)
    gstr3b = [
        {"gstin": "27AAACA1234A1Z1", "period": "2023-10", "total_tax_paid": 18000}, # Paid INV-1001, but didn't pay for INV-1002 (9000 missing)
        {"gstin": "29BBBCB5678B2Z2", "period": "2023-10", "total_tax_paid": 50000},
        {"gstin": "07CCCC7890C3Z3", "period": "2023-10", "total_tax_paid": 0},
        {"gstin": "33DDDD1111D4Z4", "period": "2023-10", "total_tax_paid": 10000}
    ]
    pd.DataFrame(gstr3b).to_excel(os.path.join(output_dir, "GSTR3B.xlsx"), index=False)

    # EWayBill
    ewaybills = [
        {"eway_bill_no": "EWB101", "invoice_number": "INV-1001", "validity": "Valid"},
        {"eway_bill_no": "EWB102", "invoice_number": "INV-1002", "validity": "Valid"},
        {"eway_bill_no": "EWB103", "invoice_number": "INV-1003", "validity": "Expired"},
        # INV-1004 missing EWay bill completely
    ]
    pd.DataFrame(ewaybills).to_excel(os.path.join(output_dir, "EWayBill.xlsx"), index=False)

    print(f"Mock data Excel files successfully generated in {output_dir}")

if __name__ == "__main__":
    generate_mock_data()
