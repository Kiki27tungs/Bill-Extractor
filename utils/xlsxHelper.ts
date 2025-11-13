import { ExtractedData, BillOfEntry } from '../types';

const escapeXml = (str: string): string => {
  return String(str).replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
};

const createSheet = (sheetName: string, headers: string[], dataRows: any[][]): string => {
    let rowsXml = `<Row>${headers.map(h => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join('')}</Row>`;
    
    dataRows.forEach(rowData => {
        rowsXml += '<Row>';
        rowData.forEach(cellData => {
            const type = typeof cellData === 'number' ? 'Number' : 'String';
            rowsXml += `<Cell><Data ss:Type="${type}">${escapeXml(String(cellData))}</Data></Cell>`;
        });
        rowsXml += '</Row>';
    });

    return `
    <Worksheet ss:Name="${sheetName}">
      <Table>${rowsXml}</Table>
    </Worksheet>`;
};

const createWorkbook = (sheetsXml: string): string => {
    return `<?xml version="1.0"?>
    <?mso-application progid="Excel.Sheet"?>
    <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
      xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
      xmlns:html="http://www.w3.org/TR/REC-html40">
      ${sheetsXml}
    </Workbook>`;
};

export const exportToXlsx = (data: ExtractedData[], filename: string) => {
    if (!data || data.length === 0) return;
    
    // For simplicity, we'll create sheets based on the first document's data structure
    // In a multi-file scenario, one might aggregate or create separate files.
    // Here, we focus on a detailed export of the first file.
    const firstDocData = data[0].data;

    // Sheet 1: Summary (Header + Part I)
    const summaryHeaders = ['Section', 'Field', 'Value'];
    const summaryRows: any[][] = [];
    Object.entries(firstDocData.HEADER).forEach(([k, v]) => summaryRows.push(['Header', k, v]));
    Object.entries(firstDocData["PART I – SUMMARY SECTIONS"]).forEach(([section, details]) => {
      Object.entries(details).forEach(([k, v]) => summaryRows.push([section, k, v]));
    });
    const summarySheet = createSheet('Summary', summaryHeaders, summaryRows);
    
    // Sheet 2: Valuation & Costs (Part II without items)
    const valuationHeaders = ['Section', 'Field', 'Value'];
    const valuationRows: any[][] = [];
    const part2 = firstDocData['PART II – INVOICE & VALUATION DETAILS'];
    Object.entries(part2["TRANSACTING PARTIES"]).forEach(([k, v]) => valuationRows.push(['Transacting Parties', k, v]));
    Object.entries(part2["COST & SERVICES"]).forEach(([k, v]) => valuationRows.push(['Cost & Services', k, v]));
    const valuationSheet = createSheet('Valuation_Costs', valuationHeaders, valuationRows);

    // Sheet 3: Item Details
    const items = part2['ITEM DETAILS'];
    const itemHeaders = items.length > 0 ? Object.keys(items[0]) : [];
    const itemRows = items.map(item => Object.values(item));
    const itemSheet = createSheet('Item_Details', itemHeaders, itemRows);

    // Sheet 4: Duties (Part III)
    const dutiesHeaders = ['Section', 'Duty Type', 'Notn No.', 'Notn SNo.', 'Rate', 'Amount', 'Duty Fg'];
    const dutiesRows: any[][] = [];
    const part3 = firstDocData['PART III – DUTIES'];
    Object.entries(part3["ITEM DUTY"].Fields).forEach(([k, v]) => dutiesRows.push(['Item Duty', k, '', '', '', v, '']));
    Object.entries(part3["OTHER DUTIES"]["Duty Types"]).forEach(([k, v]) => dutiesRows.push(['Other Duties', k, v['Notn No.'], v['Notn SNo.'], v.Rate, v.Amount, v['Duty Fg']]));
    Object.entries(part3["OTHER DUTIES – A"]["Duty Types"]).forEach(([k, v]) => dutiesRows.push(['Other Duties - A', k, v['Notn No.'], v['Notn SNo.'], v.Rate, v.Amount, v['Duty Fg']]));
    const dutiesSheet = createSheet('Duties', dutiesHeaders, dutiesRows);

    const sheetsXml = summarySheet + valuationSheet + itemSheet + dutiesSheet;
    const workbookXml = createWorkbook(sheetsXml);

    const blob = new Blob([workbookXml], { type: "application/vnd.ms-excel" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
