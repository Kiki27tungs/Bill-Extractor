
import React, { useState, useMemo } from 'react';
import { ExtractedData, BillOfEntry, SearchableItem } from '../types';
import { HeaderIcon, FileIcon, JsonIcon, SearchIcon, DashboardIcon } from './Icons';
import { DataCard } from './DataCard';
import { DataTable } from './DataTable';
import { ItemDetailsTable } from './ItemDetailsTable';
import { OtherDutiesTable } from './OtherDutiesTable';
import { DutyChart } from './DutyChart';
import { CostChart } from './CostChart';


// --- Helper to create a flat, searchable array from the data ---
const createSearchableList = (data: ExtractedData[] | null): SearchableItem[] => {
    if (!data) return [];
    const list: SearchableItem[] = [];
    
    const processObject = (obj: any, tab: string, section: string, fileName: string) => {
        Object.entries(obj).forEach(([key, value]) => {
            if (typeof value === 'string' || typeof value === 'number') {
                list.push({ fileName, tab, section, key, value: String(value) });
            }
        });
    };

    data.forEach(fileData => {
        const { fileName, data: billOfEntry } = fileData;

        if(billOfEntry.HEADER) processObject(billOfEntry.HEADER, 'HEADER', 'Header', fileName);
        if(billOfEntry["PART I – SUMMARY SECTIONS"]) {
            Object.entries(billOfEntry["PART I – SUMMARY SECTIONS"]).forEach(([sectionName, sectionData]) => {
                processObject(sectionData, 'PART I', sectionName, fileName);
            });
        }
        if(billOfEntry["PART II – INVOICE & VALUATION DETAILS"]) {
            Object.entries(billOfEntry["PART II – INVOICE & VALUATION DETAILS"]).forEach(([sectionName, sectionData]) => {
                if (sectionName === 'ITEM DETAILS') {
                     (sectionData as any[]).forEach((item, index) => {
                        Object.entries(item).forEach(([key, value]) => {
                            list.push({ fileName, tab: 'PART II', section: `Item Detail #${index + 1}`, key, value: String(value) });
                        });
                    });
                } else {
                     processObject(sectionData, 'PART II', sectionName, fileName);
                }
            });
        }
        if(billOfEntry["PART III – DUTIES"]) {
             Object.entries(billOfEntry["PART III – DUTIES"]).forEach(([sectionName, sectionData]) => {
                if (sectionName === 'ITEM DUTY') {
                    processObject((sectionData as any).Fields, 'PART III', 'Item Duty', fileName);
                } else {
                    Object.entries((sectionData as any)['Duty Types']).forEach(([dutyType, details]) => {
                        Object.entries(details as object).forEach(([key, value]) => {
                             list.push({ fileName, tab: 'PART III', section: `${sectionName} - ${dutyType}`, key, value: String(value) });
                        });
                    });
                }
            });
        }
    });
    return list;
};

// --- Sub-components for each tab's content ---

const TabContentContainer: React.FC<{children: React.ReactNode}> = ({ children }) => (
    <div className="p-4 sm:p-6 flex-1 overflow-auto bg-white rounded-b-3xl">{children}</div>
);

const Section: React.FC<{title: string; children: React.ReactNode}> = ({ title, children }) => (
    <div className="mb-6">
        <h3 className="text-md font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-cyan-600 border-b-2 border-slate-200 pb-2">{title}</h3>
        {children}
    </div>
);

const FileContentWrapper: React.FC<{ fileName: string; children: React.ReactNode; className?: string }> = ({ fileName, children, className }) => (
    <div className={`flex-1 min-w-[300px] bg-slate-50/70 p-4 rounded-xl border border-slate-200 ${className}`}>
        <h4 className="font-bold text-slate-800 mb-3 pb-2 border-b border-slate-300 truncate" title={fileName}>
            {fileName}
        </h4>
        {children}
    </div>
);


const DashboardTab: React.FC<{ data: ExtractedData[] }> = ({ data }) => (
     <div className="flex flex-col xl:flex-row gap-6">
        {data.map(item => (
            <FileContentWrapper key={item.fileName} fileName={item.fileName} className="flex-1 min-w-[400px]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-4 text-center">Duty Summary</h3>
                        <DutyChart dutySummary={item.data['PART I – SUMMARY SECTIONS']['DUTY SUMMARY']} />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-4 text-center">Cost & Services</h3>
                        <CostChart costData={item.data['PART II – INVOICE & VALUATION DETAILS']['COST & SERVICES']} />
                    </div>
                </div>
            </FileContentWrapper>
        ))}
    </div>
);

const HeaderTab: React.FC<{ data: ExtractedData[] }> = ({ data }) => (
    <div className="flex flex-col lg:flex-row gap-6">
        {data.map(item => (
            <FileContentWrapper key={item.fileName} fileName={item.fileName}>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(item.data.HEADER).map(([key, value]) => (
                        <DataCard key={key} label={key} value={value} />
                    ))}
                </div>
            </FileContentWrapper>
        ))}
    </div>
);

const Part1Tab: React.FC<{ data: ExtractedData[] }> = ({ data }) => {
    return (
        <div className="flex flex-col lg:flex-row gap-6">
            {data.map(item => (
                <FileContentWrapper key={item.fileName} fileName={item.fileName}>
                    <div className="space-y-6">
                        <Section title="Status"><DataTable data={item.data["PART I – SUMMARY SECTIONS"].STATUS} /></Section>
                        <Section title="Duty Summary"><DataTable data={item.data["PART I – SUMMARY SECTIONS"]["DUTY SUMMARY"]} /></Section>
                        <Section title="Challan Detail"><DataTable data={item.data["PART I – SUMMARY SECTIONS"]["CHALLAN DETAIL"]} /></Section>
                        <Section title="Invoice Detail Summary"><DataTable data={item.data["PART I – SUMMARY SECTIONS"]["INVOICE DETAIL SUMMARY"]} /></Section>
                    </div>
                </FileContentWrapper>
            ))}
        </div>
    );
};
const Part2Tab: React.FC<{ data: ExtractedData[] }> = ({ data }) => {
    return (
        <div className="flex flex-col lg:flex-row gap-6">
            {data.map(item => (
                 <FileContentWrapper key={item.fileName} fileName={item.fileName}>
                    <div className="space-y-6">
                        <Section title="Transacting Parties"><DataTable data={item.data["PART II – INVOICE & VALUATION DETAILS"]["TRANSACTING PARTIES"]} /></Section>
                        <Section title="Cost & Services"><DataTable data={item.data["PART II – INVOICE & VALUATION DETAILS"]["COST & SERVICES"]} /></Section>
                        <Section title="Item Details"><ItemDetailsTable items={item.data["PART II – INVOICE & VALUATION DETAILS"]["ITEM DETAILS"]} /></Section>
                    </div>
                </FileContentWrapper>
            ))}
        </div>
    );
};
const Part3Tab: React.FC<{ data: ExtractedData[] }> = ({ data }) => {
    return (
        <div className="flex flex-col lg:flex-row gap-6">
            {data.map(item => (
                <FileContentWrapper key={item.fileName} fileName={item.fileName}>
                    <div className="space-y-6">
                        <Section title="Item Duty"><DataTable data={item.data["PART III – DUTIES"]["ITEM DUTY"].Fields} /></Section>
                        <Section title="Other Duties"><OtherDutiesTable data={item.data["PART III – DUTIES"]["OTHER DUTIES"]} /></Section>
                        <Section title="Other Duties – A"><OtherDutiesTable data={item.data["PART III – DUTIES"]["OTHER DUTIES – A"]} /></Section>
                    </div>
                 </FileContentWrapper>
            ))}
        </div>
    );
};

const JsonTab: React.FC<{ data: ExtractedData[] }> = ({ data }) => (
    <pre className="text-xs text-left bg-slate-800 text-slate-100 p-4 rounded-xl whitespace-pre-wrap break-all">
        {JSON.stringify(data, null, 2)}
    </pre>
);

const SearchTab: React.FC<{ data: ExtractedData[] | null }> = ({ data }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const searchableList = useMemo(() => createSearchableList(data), [data]);

    const filteredResults = useMemo(() => {
        if (!searchTerm.trim()) return [];
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return searchableList.filter(
            item =>
                item.key.toLowerCase().includes(lowerCaseSearchTerm) ||
                String(item.value).toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [searchTerm, searchableList]);

    return (
        <div className="flex flex-col h-full">
            <div className="relative mb-4">
                <input
                    type="text"
                    placeholder="Search all extracted fields across all files..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white rounded-full py-3 pl-12 pr-4 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
                />
                 <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-slate-400" />
                 </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                {searchTerm.trim() && (
                     <ul className="space-y-2">
                        {filteredResults.length > 0 ? (
                             filteredResults.map((item, index) => (
                                <li key={index} className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
                                    <p className="text-xs font-bold text-slate-500 truncate">{item.fileName}</p>
                                    <div className="text-xs text-pink-600 font-semibold">{item.tab} &gt; {item.section}</div>
                                    <div className="text-sm font-bold text-slate-800">{item.key}</div>
                                    <div className="text-sm text-cyan-800 break-all">{item.value}</div>
                                </li>
                             ))
                        ) : (
                            <p className="text-center text-slate-500 mt-8">No results found for "{searchTerm}"</p>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
};

// --- Main Tabs Component ---

const TABS = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: DashboardIcon, color: 'pink' },
    { id: 'HEADER', label: 'Header', icon: HeaderIcon, color: 'orange' },
    { id: 'PART I', label: 'Part I', icon: FileIcon, color: 'green' },
    { id: 'PART II', label: 'Part II', icon: FileIcon, color: 'blue' },
    { id: 'PART III', label: 'Part III', icon: FileIcon, color: 'violet' },
    { id: 'JSON', label: 'JSON Output', icon: JsonIcon, color: 'cyan' },
    { id: 'SEARCH', label: 'Search', icon: SearchIcon, color: 'indigo' },
];

const tabColorClasses = {
    pink: "from-pink-600 to-rose-500 shadow-pink-500/50",
    orange: "from-orange-500 to-amber-500 shadow-orange-500/50",
    green: "from-green-500 to-emerald-500 shadow-green-500/50",
    blue: "from-sky-500 to-cyan-500 shadow-sky-500/50",
    violet: "from-violet-600 to-purple-600 shadow-violet-500/50",
    cyan: "from-cyan-500 to-teal-500 shadow-cyan-500/50",
    indigo: "from-indigo-500 to-blue-500 shadow-indigo-500/50",
};

interface ResultsTabsProps {
    data: ExtractedData[];
    isLoading: boolean;
    error: string | null;
    activeTab: string;
    setActiveTab: (id: string) => void;
}

export const ResultsTabs: React.FC<ResultsTabsProps> = ({ data, isLoading, error, activeTab, setActiveTab }) => {
    
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center bg-white rounded-b-3xl">
                    <svg className="animate-spin h-10 w-10 text-slate-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-lg font-bold">Extracting Data...</p>
                    <p className="text-slate-500">Please wait, this may take a moment.</p>
                </div>
            );
        }
        if (error && data.length === 0) {
            return (
                 <div className="flex flex-col items-center justify-center h-full text-center p-4 bg-white rounded-b-3xl">
                    <div className="text-5xl mb-4">😥</div>
                    <p className="text-lg font-bold text-red-600">Extraction Failed</p>
                    <p className="text-slate-500 max-w-md">{error}</p>
                </div>
            );
        }
        if (data.length === 0) {
             return (
                <div className="flex flex-col items-center justify-center h-full text-center bg-white rounded-b-3xl">
                    <div className="text-5xl mb-4">✨</div>
                    <p className="text-lg font-bold">Ready to Extract</p>
                    <p className="text-slate-500">Upload one or more Bill of Entry PDFs to begin.</p>
                </div>
            );
        }
        
        return (
            <TabContentContainer>
                {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded" role="alert"><p className="font-bold">Extraction Warning</p><p>{error}</p></div>}
                {activeTab === 'DASHBOARD' && <DashboardTab data={data} />}
                {activeTab === 'HEADER' && <HeaderTab data={data} />}
                {activeTab === 'PART I' && <Part1Tab data={data} />}
                {activeTab === 'PART II' && <Part2Tab data={data} />}
                {activeTab === 'PART III' && <Part3Tab data={data} />}
                {activeTab === 'JSON' && <JsonTab data={data} />}
                {activeTab === 'SEARCH' && <SearchTab data={data} />}
            </TabContentContainer>
        );
    };

    return (
        <div className="flex flex-col h-full">
            {/* Tabs Header */}
            <div className="flex-shrink-0 flex items-center border-b border-slate-200 px-2 sm:px-4 space-x-1 sm:space-x-2 bg-slate-100/70 rounded-t-3xl overflow-x-auto">
                {TABS.map(tab => {
                    const isActive = activeTab === tab.id;
                    const colorClass = tabColorClasses[tab.color as keyof typeof tabColorClasses];
                    return (
                        <button 
                            key={tab.id} 
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center flex-shrink-0 gap-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-bold rounded-t-lg transition-all duration-300 outline-none
                                ${isActive 
                                    ? `bg-gradient-to-r ${colorClass} text-white shadow-lg -translate-y-1` 
                                    : 'text-slate-500 hover:bg-white/70'}`
                            }
                        >
                           <tab.icon className="w-4 h-4" />
                           <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    )
                })}
            </div>
            {/* Tab Content */}
            {renderContent()}
        </div>
    );
};
