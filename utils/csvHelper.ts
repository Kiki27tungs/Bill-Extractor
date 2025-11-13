import { ExtractedData, ItemDetail, BillOfEntry } from '../types';

// Flattens all data *except* for the item details array
const flattenParentData = (data: BillOfEntry) => {
    const flat: { [key: string]: any } = {};
    Object.entries(data).forEach(([key, value]) => {
        if (key === 'PART II – INVOICE & VALUATION DETAILS') {
            Object.entries(value).forEach(([subKey, subValue]) => {
                if (subKey !== 'ITEM DETAILS') { // Exclude item details from this initial flattening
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


export const exportToCsv = (data: ExtractedData[], filename: string) => {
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
            // If no items, just add the parent data
            const row = { fileName: entry.fileName, ...parentData };
            Object.keys(row).forEach(h => allHeaders.add(h));
            allRows.push(row);
        }
    });

    const headers = Array.from(allHeaders);
    let csvContent = headers.join(',') + '\r\n';

    allRows.forEach(row => {
        const values = headers.map(header => {
            let cell = row[header] === null || row[header] === undefined ? '' : row[header];
            if (typeof cell === 'object') {
                cell = JSON.stringify(cell);
            }
            let cellString = String(cell);
            // Escape quotes and wrap in quotes if it contains a comma, newline, or quote
            if (cellString.includes('"') || cellString.includes(',') || cellString.includes('\n') || cellString.includes('\r')) {
                cellString = `"${cellString.replace(/"/g, '""')}"`;
            }
            return cellString;
        });
        csvContent += values.join(',') + '\r\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
