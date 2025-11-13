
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
    let headerXml = `<Row>${headers.map(h => `<Cell ss:StyleID="s62"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join('')}</Row>`;
    
    let rowsXml = dataRows.map(rowData => {
        const cellsXml = rowData.map(cellData => {
            const type = typeof cellData === 'number' ? 'Number' : 'String';
            return `<Cell><Data ss:Type="${type}">${escapeXml(String(cellData))}</Data></Cell>`;
        }).join('');
        return `<Row>${cellsXml}</Row>`;
    }).join('');

    return `
    <Worksheet ss:Name="${sheetName}">
      <Table>${headerXml}${rowsXml}</Table>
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
      <Styles>
        <Style ss:ID="s62">
            <Font ss:FontName="Calibri" x:Family="Swiss" ss:Size="11" ss:Color="#000000" ss:Bold="1"/>
        </Style>
      </Styles>
      ${sheetsXml}
    </Workbook>`;
};

// Flattens all data *except* for the item details array
const flattenParentData = (data: BillOfEntry) => {
    const flat: { [key: string]: any } = {};
    Object.entries(data).forEach(([key, value]) => {
        if (key === 'PART II – INVOICE & VALUATION DETAILS') {
            Object.entries(value).forEach(([subKey, subValue]) => {
                if (subKey !== 'ITEM DETAILS') { // Exclude item details
                    if (typeof subValue === 'object' && subValue !== null) {
                        Object.entries(subValue).forEach(([field, val]) => {
                            flat[`${key}.${subKey}.${field}`] = val;
                        });
                    }
                }
            });
        } else if (typeof value === 'object' && value !== null) {
            Object.entries(value).forEach(([subKey, subValue]) => {
                 if (typeof subValue === 'object' && subValue !== null) {
                    Object.entries(subValue).forEach(([field, val]) => {
                       flat[`${key}.${subKey}.${field}`] = val;
                    });
                }
            });
        } else {
            flat[key] = value;
        }
    });
    return flat;
};


export const exportToXlsx = (data: ExtractedData[], filename: string) => {
    if (!data || data.length === 0) return;

    const allRows: any[] = [];
    let allHeaders: Set<string> = new Set(['fileName']);

    data.forEach(entry => {
        const parentData = flattenParentData(entry.data);
        const itemDetails = entry.data['PART II – INVOICE & VALUATION DETAILS']['ITEM DETAILS'];

        if (itemDetails && itemDetails.length > 0) {
            itemDetails.forEach(item => {
                const row = {
                    fileName: entry.fileName,
                    ...parentData,
                    ...item,
                };
                Object.keys(row).forEach(h => allHeaders.add(h));
                allRows.push(row);
            });
        } else {
            const row = { fileName: entry.fileName, ...parentData };
            Object.keys(row).forEach(h => allHeaders.add(h));
            allRows.push(row);
        }
    });

    const headers = Array.from(allHeaders);
    const dataRows = allRows.map(row => headers.map(header => row[header] ?? ''));

    const sheet = createSheet('All Data', headers, dataRows);
    const workbookXml = createWorkbook(sheet);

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
