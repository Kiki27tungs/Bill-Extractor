
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { ResultsTabs } from './components/ResultsTabs';
import { extractBillOfEntryData } from './services/geminiService';
import { ExtractedData } from './types';
import { exportToCsv } from './utils/csvHelper';
import { exportToXlsx } from './utils/xlsxHelper';
import { exportToJson } from './utils/jsonHelper';
import { JsonIcon, CsvIcon, ExcelIcon } from './components/Icons';

const App: React.FC = () => {
    const [extractedData, setExtractedData] = useState<ExtractedData[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('DASHBOARD');

    const handleExtraction = useCallback(async (files: File[]) => {
        if (files.length === 0) {
            setError("Please select one or more PDF files.");
            setExtractedData([]);
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setExtractedData([]);
        setActiveTab('DASHBOARD');

        try {
            const extractionPromises = files.map(file => 
                extractBillOfEntryData(file).then(data => ({ fileName: file.name, data }))
            );

            const results = await Promise.allSettled(extractionPromises);

            const successfulExtractions = results
                .filter((r): r is PromiseFulfilledResult<ExtractedData> => r.status === 'fulfilled')
                .map(r => r.value);

            const failedExtractions = results
                .filter((r): r is PromiseRejectedResult => r.status === 'rejected');

            setExtractedData(successfulExtractions);

            if (failedExtractions.length > 0) {
                const failedFileNames = files
                    .filter((_, index) => results[index].status === 'rejected')
                    .map(f => f.name)
                    .join(', ');
                setError(`Extraction failed for ${failedExtractions.length} file(s): ${failedFileNames}. Please check the console for details.`);
            }

        } catch (err) {
            console.error("Extraction error:", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(`Extraction failed: ${errorMessage}. Please check the console and ensure your API key is valid.`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleDownload = (format: 'json' | 'csv' | 'xlsx') => {
        if (extractedData.length === 0) return;
        const baseFileName = 'bill-of-entry-export';
        switch (format) {
            case 'json':
                exportToJson(extractedData, `${baseFileName}.json`);
                break;
            case 'csv':
                exportToCsv(extractedData, `${baseFileName}.csv`);
                break;
            case 'xlsx':
                exportToXlsx(extractedData, `${baseFileName}.xlsx`);
                break;
        }
    };

    return (
        <div className="min-h-screen font-sans text-slate-800 flex flex-col p-4 sm:p-6 lg:p-8 gap-6">
            {/* Header */}
            <header className="flex-shrink-0 frosted-glass rounded-3xl p-4 shadow-xl shadow-slate-200/80">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-center tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-500">
                    📄 Bill of Entry Extractor
                </h1>
            </header>

            {/* Main Content */}
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
                {/* Left Panel */}
                <aside className="lg:col-span-3">
                    <div className="frosted-glass rounded-3xl p-6 shadow-xl shadow-slate-200/80 h-fit">
                       <h2 className="text-xl font-bold mb-4 text-center text-slate-700">Upload Bill of Entry PDF(s)</h2>
                       <FileUpload onExtract={handleExtraction} isLoading={isLoading} />
                    </div>
                </aside>
                
                {/* Right Panel */}
                <section className="lg:col-span-9 flex flex-col frosted-glass rounded-3xl shadow-xl shadow-slate-200/80 min-h-[500px] lg:min-h-0">
                    <ResultsTabs 
                        data={extractedData}
                        isLoading={isLoading}
                        error={error}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />
                </section>
            </main>

            {/* Footer */}
            <footer className="flex-shrink-0 frosted-glass rounded-3xl p-4 shadow-xl shadow-slate-200/80">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button onClick={() => handleDownload('json')} disabled={extractedData.length === 0 || isLoading} className="flex items-center gap-2 font-bold text-white px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-500/50 disabled:shadow-none">
                        <JsonIcon className="w-5 h-5" /> Download JSON
                    </button>
                    <button onClick={() => handleDownload('csv')} disabled={extractedData.length === 0 || isLoading} className="flex items-center gap-2 font-bold text-white px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/50 disabled:shadow-none">
                        <CsvIcon className="w-5 h-5" /> Download CSV
                    </button>
                    <button onClick={() => handleDownload('xlsx')} disabled={extractedData.length === 0 || isLoading} className="flex items-center gap-2 font-bold text-white px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/50 disabled:shadow-none">
                        <ExcelIcon className="w-5 h-5" /> Download Excel
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default App;
