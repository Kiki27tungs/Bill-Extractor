import React, { useState, useMemo } from 'react';
import { ExtractedData } from '../types';
import { DataTable } from './DataTable';
import { ItemDetailsTable } from './ItemDetailsTable';
import { OtherDutiesTable } from './OtherDutiesTable';

interface CardProps {
    title: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
    id?: string;
    hasMatch?: boolean;
}

const Card: React.FC<CardProps> = ({ title, children, defaultOpen = false, id, hasMatch = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div id={id} className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden scroll-mt-28">
            <h3 className="bg-white border-b border-slate-200">
                <button
                    type="button"
                    className="flex justify-between items-center w-full py-4 px-5 font-bold text-left text-slate-800 hover:bg-slate-50 focus:outline-none"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-expanded={isOpen}
                >
                    <span className="text-lg">{title}</span>
                    <div className="flex items-center space-x-2">
                         {hasMatch && !isOpen && (
                            <span className="px-2 py-0.5 text-xs font-semibold bg-yellow-300 text-yellow-800 rounded-full">
                                Match
                            </span>
                        )}
                        <svg className={`w-4 h-4 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 10 6">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 4 4 4-4" />
                        </svg>
                    </div>
                </button>
            </h3>
            <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[10000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-5 border-t border-slate-200">
                    {children}
                </div>
            </div>
        </div>
    );
};

interface FileCardProps {
    result: ExtractedData;
    isFirst: boolean;
    searchTerm: string;
}

export const FileCard: React.FC<FileCardProps> = ({ result, isFirst, searchTerm }) => {
    const { fileName, data } = result;

    const sectionHasMatch = useMemo(() => {
        if (!searchTerm) {
            return { header: false, part1: false, part2: false, part3: false };
        }
        const check = (obj: any) => JSON.stringify(obj).toLowerCase().includes(searchTerm.toLowerCase());
        return {
            header: check(data.HEADER),
            part1: check(data['PART I – SUMMARY SECTIONS']),
            part2: check(data['PART II – INVOICE & VALUATION DETAILS']),
            part3: check(data['PART III – DUTIES']),
        };
    }, [data, searchTerm]);

    return (
        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b border-slate-300">{fileName}</h2>
            <div className="space-y-4">
                {/* FIX: Removed unsupported 'searchTerm' prop. */}
                <Card title="Header" defaultOpen={true} hasMatch={sectionHasMatch.header} id={isFirst ? 'header' : undefined}>
                    <DataTable data={data.HEADER} />
                </Card>

                <Card title="Part I – Summary Sections" id={isFirst ? 'part-1' : undefined} hasMatch={sectionHasMatch.part1}>
                    <h4 className="text-md font-semibold mb-2 text-slate-700">Status</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <DataTable data={data['PART I – SUMMARY SECTIONS'].STATUS} />
                    <h4 className="text-md font-semibold mt-4 mb-2 text-slate-700">Duty Summary</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <DataTable data={data['PART I – SUMMARY SECTIONS']['DUTY SUMMARY']}/>
                    <h4 className="text-md font-semibold mt-4 mb-2 text-slate-700">Challan Detail</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <DataTable data={data['PART I – SUMMARY SECTIONS']['CHALLAN DETAIL']}/>
                     <h4 className="text-md font-semibold mt-4 mb-2 text-slate-700">Invoice Detail Summary</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <DataTable data={data['PART I – SUMMARY SECTIONS']['INVOICE DETAIL SUMMARY']}/>
                </Card>

                 <Card title="Part II – Invoice & Valuation Details" id={isFirst ? 'part-2' : undefined} hasMatch={sectionHasMatch.part2}>
                    <h4 className="text-md font-semibold mb-2 text-slate-700">Transacting Parties</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <DataTable data={data['PART II – INVOICE & VALUATION DETAILS']['TRANSACTING PARTIES']}/>
                    <h4 className="text-md font-semibold mt-4 mb-2 text-slate-700">Cost & Services</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <DataTable data={data['PART II – INVOICE & VALUATION DETAILS']['COST & SERVICES']}/>
                    <h4 className="text-md font-semibold mt-4 mb-2 text-slate-700">Item Details</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <ItemDetailsTable items={data['PART II – INVOICE & VALUATION DETAILS']['ITEM DETAILS']}/>
                </Card>

                 <Card title="Part III – Duties" id={isFirst ? 'part-3' : undefined} hasMatch={sectionHasMatch.part3}>
                    <h4 className="text-md font-semibold mb-2 text-slate-700">Item Duty</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <DataTable data={data['PART III – DUTIES']['ITEM DUTY'].Fields}/>
                    <h4 className="text-md font-semibold mt-4 mb-2 text-slate-700">Other Duties</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <OtherDutiesTable data={data['PART III – DUTIES']['OTHER DUTIES']}/>
                    <h4 className="text-md font-semibold mt-4 mb-2 text-slate-700">Other Duties – A</h4>
                    {/* FIX: Removed unsupported 'searchTerm' prop. */}
                    <OtherDutiesTable data={data['PART III – DUTIES']['OTHER DUTIES – A']}/>
                </Card>
            </div>
        </div>
    );
};