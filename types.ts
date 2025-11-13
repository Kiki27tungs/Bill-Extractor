
export interface Header {
    "Port Code": string;
    "IEC/Br": string;
    "GSTIN/TYPE": string;
    "CB CODE": string;
    "TYPE": string;
    "Port Details": string;
    "Nos": string;
    "BILL OF ENTRY FOR HOME CONSUMPTION": string;
    "PKG": string;
    "BE No": string;
    "BE Date": string;
    "BE Type": string;
    "INV": string;
    "ITEM": string;
    "CONT": string;
    "G.WT (KGS)": string;
}

export interface Status {
    "1. BE No": string;
    "2. BE Date": string;
    "3. BE Type": string;
    "4. BE Status": string;
    "5. Port of Import": string;
    "6. Importer Name": string;
    "7. CHA Code": string;
    "8. CHA Name": string;
    "9. Total Packages": string;
    "10. Gross Weight (Kgs)": string;
    "11. Net Weight (Kgs)": string;
    "12. Assessment Date": string;
    "13. Out of Charge Date": string;
    "14. Examination Status": string;
    "15. ICD/Port Code": string;
    "16. Remarks": string;
}

export interface DutySummary {
    "1. Basic Customs Duty": string;
    "2. Countervailing Duty": string;
    "3. Social Welfare Surcharge": string;
    "4. IGST": string;
    "5. GST Compensation Cess": string;
    "6. Anti-Dumping Duty": string;
    "7. Safeguard Duty": string;
    "8. Agriculture Infrastructure Cess": string;
    "9. Customs Education Cess": string;
    "10. Health Cess": string;
    "11. Additional Duty": string;
    "12. Total Duty Assessed": string;
    "13. Exemption Notification No.": string;
    "14. Exemption Notification Serial No.": string;
    "15. Duty Payable": string;
    "16. Duty Paid": string;
    "17. Duty Foregone": string;
    "18. Remarks": string;
    "19. Total Duty in Words": string;
}

export interface ChallanDetail {
    "1. Challan No": string;
    "2. Challan Date": string;
    "3. Challan Amount": string;
    "4. Challan Status": string;
}

export interface InvoiceDetailSummary {
    "1. Invoice No": string;
    "2. Invoice Date": string;
    "3. Invoice Value": string;
    "4. Currency": string;
}

export interface TransactingParties {
    "Supplier Name & Address": string;
}

export interface CostAndServices {
    "1. C&B": string;
    "2. CoC": string;
    "3. CoP": string;
    "4. HND CHG": string;
    "5. G&S": string;
    "6. DOC. CH": string;
    "7. COO": string;
    "8. R & LF": string;
    "9. OTH COST": string;
    "10. LD / ULD": string;
    "11. WS": string;
    "12. OTC": string;
    "13. MISC CHARGE": string;
    "14. ASS. VALUE": string;
}

export interface ItemDetail {
    "1. Inv Sl No": string;
    "2. CTH": string;
    "3. Description": string;
    "4. Quantity": string;
    "5. Unit": string;
    "6. Rate": string;
    "7. Amount": string;
    "8. BCD Notn": string;
    "9. BCD S.No": string;
    "10. IGST Notn": string;
    "11. IGST S.No": string;
}
export type ItemDetails = ItemDetail[];


export interface ItemDutyFields {
    "1. BCD": string;
    "2. CVD_05": string;
    "3. SWS": string;
    "4. SAD": string;
    "5. IGST": string;
    "6. G. CESS": string;
    "7. ADD": string;
    "8. CVD": string;
    "9. SG": string;
    "10. T. VALUE": string;
}

export interface ItemDuty {
    Subheader: string;
    Fields: ItemDutyFields;
}

export interface OtherDutyType {
    "Notn No."?: string;
    "Notn SNo."?: string;
    "Rate"?: string;
    "Amount"?: string;
    "Duty Fg"?: string;
}

export interface OtherDutiesSection {
    "Main Header": string;
    "Duty Types": {
        [key: string]: OtherDutyType;
    };
}


export interface BillOfEntry {
    HEADER: Header;
    "PART I – SUMMARY SECTIONS": {
        STATUS: Status;
        "DUTY SUMMARY": DutySummary;
        "CHALLAN DETAIL": ChallanDetail;
        "INVOICE DETAIL SUMMARY": InvoiceDetailSummary;
    };
    "PART II – INVOICE & VALUATION DETAILS": {
        "TRANSACTING PARTIES": TransactingParties;
        "COST & SERVICES": CostAndServices;
        "ITEM DETAILS": ItemDetails;
    };
    "PART III – DUTIES": {
        "ITEM DUTY": ItemDuty;
        "OTHER DUTIES": OtherDutiesSection;
        "OTHER DUTIES – A": OtherDutiesSection;
    };
}


export interface ExtractedData {
    fileName: string;
    data: BillOfEntry;
}

export interface SearchableItem {
    fileName: string;
    tab: string;
    section: string;
    key: string;
    value: string;
}
