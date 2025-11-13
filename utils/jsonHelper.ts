import { ExtractedData } from '../types';

export const exportToJson = (data: ExtractedData[], filename: string) => {
    if (!data || data.length === 0) return;

    // If there's only one file, export the single object, otherwise export the array
    const exportData = data.length === 1 ? data[0] : data;

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
