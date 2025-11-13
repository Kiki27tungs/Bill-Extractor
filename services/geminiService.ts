import { GoogleGenAI } from "@google/genai";
import { BillOfEntry } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
    const base64EncodedData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
    });

    return {
        inlineData: {
            data: base64EncodedData,
            mimeType: file.type,
        },
    };
};

const billOfEntrySchema = {
    "HEADER": {
        "Port Code": "", "IEC/Br": "", "GSTIN/TYPE": "", "CB CODE": "", "TYPE": "", "Port Details": "", "Nos": "", "BILL OF ENTRY FOR HOME CONSUMPTION": "", "PKG": "", "BE No": "", "BE Date": "", "BE Type": "", "INV": "", "ITEM": "", "CONT": "", "G.WT (KGS)": ""
    },
    "PART I – SUMMARY SECTIONS": {
        "STATUS": {
            "1. BE No": "", "2. BE Date": "", "3. BE Type": "", "4. BE Status": "", "5. Port of Import": "", "6. Importer Name": "", "7. CHA Code": "", "8. CHA Name": "", "9. Total Packages": "", "10. Gross Weight (Kgs)": "", "11. Net Weight (Kgs)": "", "12. Assessment Date": "", "13. Out of Charge Date": "", "14. Examination Status": "", "15. ICD/Port Code": "", "16. Remarks": ""
        },
        "DUTY SUMMARY": {
            "1. Basic Customs Duty": "", "2. Countervailing Duty": "", "3. Social Welfare Surcharge": "", "4. IGST": "", "5. GST Compensation Cess": "", "6. Anti-Dumping Duty": "", "7. Safeguard Duty": "", "8. Agriculture Infrastructure Cess": "", "9. Customs Education Cess": "", "10. Health Cess": "", "11. Additional Duty": "", "12. Total Duty Assessed": "", "13. Exemption Notification No.": "", "14. Exemption Notification Serial No.": "", "15. Duty Payable": "", "16. Duty Paid": "", "17. Duty Foregone": "", "18. Remarks": "", "19. Total Duty in Words": ""
        },
        "CHALLAN DETAIL": {
            "1. Challan No": "", "2. Challan Date": "", "3. Challan Amount": "", "4. Challan Status": ""
        },
        "INVOICE DETAIL SUMMARY": {
            "1. Invoice No": "", "2. Invoice Date": "", "3. Invoice Value": "", "4. Currency": ""
        }
    },
    "PART II – INVOICE & VALUATION DETAILS": {
        "TRANSACTING PARTIES": { "Supplier Name & Address": "" },
        "COST & SERVICES": {
            "1. C&B": "", "2. CoC": "", "3. CoP": "", "4. HND CHG": "", "5. G&S": "", "6. DOC. CH": "", "7. COO": "", "8. R & LF": "", "9. OTH COST": "", "10. LD / ULD": "", "11. WS": "", "12. OTC": "", "13. MISC CHARGE": "", "14. ASS. VALUE": ""
        },
        "ITEM DETAILS": [
            { "1. Inv Sl No": "", "2. CTH": "", "3. Description": "", "4. Quantity": "", "5. Unit": "", "6. Rate": "", "7. Amount": "", "8. BCD Notn": "", "9. BCD S.No": "", "10. IGST Notn": "", "11. IGST S.No": "" }
        ]
    },
    "PART III – DUTIES": {
        "ITEM DUTY": { "Subheader": "DUTY", "Fields": { "1. BCD": "", "2. CVD_05": "", "3. SWS": "", "4. SAD": "", "5. IGST": "", "6. G. CESS": "", "7. ADD": "", "8. CVD": "", "9. SG": "", "10. T. VALUE": "" } },
        "OTHER DUTIES": { "Main Header": "DUTY", "Duty Types": { "SP EXD": {"Notn No.": "", "Notn SNo.": "", "Rate": "", "Amount": "", "Duty Fg": ""}, "CHCESS": {}, "TTA": {}, "CESS": {}, "CAIDC": {}, "EAIDC": {}, "CUS EDC": {}, "CUS HEC": {}, "NCD": {}, "AGGR": {} } },
        "OTHER DUTIES – A": { "Main Header": "DUTY", "Duty Types": { "OTHCUS": {"Notn No.": "", "Notn SNo.": "", "Rate": "", "Amount": "", "Duty Fg": ""}, "OTHCVD": {}, "PETR CUS": {}, "INFRA CES": {}, "CUS CVD": {} } }
    }
};


export const extractBillOfEntryData = async (file: File): Promise<BillOfEntry> => {
    const imagePart = await fileToGenerativePart(file);

    // FIX: Re-created the prompt string to ensure there are no hidden syntax errors that could cause the parser to fail.
    const prompt = `You are an expert AI assistant specializing in extracting structured data from Indian Custom Bill of Entry PDF documents.
Analyze the provided PDF file and extract all relevant information.
Your output MUST be a single, valid JSON object that strictly follows this schema.
Do not wrap the JSON in markdown code fences (\`\`\`json ... \`\`\`).
Pay close attention to all fields, ensuring every single value is extracted with high accuracy.
For "ITEM DETAILS", you must extract all items present in the document as an array of objects.
If a value for a field is not found in the document, return an empty string "" for that field.

JSON Schema to follow:
${JSON.stringify(billOfEntrySchema, null, 2)}
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { text: prompt },
                    imagePart,
                ]
            },
            config: {
                responseMimeType: 'application/json',
            }
        });

        const jsonText = response.text.trim();
        const parsedData: BillOfEntry = JSON.parse(jsonText);
        return parsedData;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error && error.message.includes('JSON')) {
             throw new Error("Failed to parse the response from the AI model. The format was invalid.");
        }
        throw new Error("Failed to extract data from PDF. The AI model returned an error.");
    }
};
