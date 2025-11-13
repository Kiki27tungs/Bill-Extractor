import React, { useMemo, useEffect } from 'react';
import { ExtractedData, DutySummary, CostAndServices } from '../types';
import { DutyChart } from './DutyChart';
import { CostChart } from './CostChart';
import { FileCard } from './FileCard';

const aggregateDutyData = (results: ExtractedData[]): DutySummary => {
    const aggregated: { [key: string]: number } = {};

    results.forEach(({ data }) => {
        const dutySummary = data["PART I – SUMMARY SECTIONS"]["DUTY SUMMARY"];
        for (const key in dutySummary) {
            if (Object.prototype.hasOwnProperty.call(dutySummary, key)) {
                const typedKey = key as keyof DutySummary;
                const valueStr = dutySummary[typedKey] || "0";
                if (typeof valueStr === 'string' && !key.includes('Words') && !key.includes('Notification')) {
                    const value = parseFloat(valueStr.replace(/,/g, ''));
                    if (!isNaN(value)) {
                        aggregated[typedKey] = (aggregated[typedKey] || 0) + value;
                    }
                }
            }
        }
    });

    const finalSummary: DutySummary = { ...results[0]?.data["PART I – SUMMARY SECTIONS"]["DUTY SUMMARY"] };
     for (const key in finalSummary) {
        const typedKey = key as keyof DutySummary;
        if (aggregated[typedKey] !== undefined) {
             (finalSummary as any)[typedKey] = String(aggregated[typedKey]);
        } else {
            // Keep non-numeric values from the first file as representative
            if(key.includes('Words') || key.includes('Notification') || key.includes('Remarks')) {
                 finalSummary[typedKey] = results[0]?.data["PART I – SUMMARY SECTIONS"]["DUTY SUMMARY"][typedKey] || "N/A";
            } else {
                 (finalSummary as any)[typedKey] = "0";
            }
        }
    }
    return finalSummary;
};

const aggregateCostData = (results: ExtractedData[]): CostAndServices => {
    const aggregated: { [key: string]: number } = {};
    results.forEach(({ data }) => {
        const costSummary = data["PART II – INVOICE & VALUATION DETAILS"]["COST & SERVICES"];
        for (const key in costSummary) {
            if (Object.prototype.hasOwnProperty.call(costSummary, key)) {
                const typedKey = key as keyof CostAndServices;
                const valueStr = costSummary[typedKey] || "0";
                const value = parseFloat(valueStr.replace(/,/g, ''));
                if (!isNaN(value)) {
                    aggregated[typedKey] = (aggregated[typedKey] || 0) + value;
                }
            }
        }
    });
     const finalCosts: CostAndServices = { ...results[0]?.data["PART II – INVOICE & VALUATION DETAILS"]["COST & SERVICES"] };
     for (const key in finalCosts) {
         const typedKey = key as keyof CostAndServices;
         (finalCosts as any)[typedKey] = String(aggregated[typedKey] || "0");
     }
    return finalCosts;
}


interface ResultsDisplayProps {
    results: ExtractedData[];
    searchTerm: string;
    onSectionChange: (sectionId: string) => void;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, searchTerm, onSectionChange }) => {
    const aggregatedDutySummary = useMemo(() => aggregateDutyData(results), [results]);
    const aggregatedCostServices = useMemo(() => aggregateCostData(results), [results]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        onSectionChange(entry.target.id);
                    }
                });
            },
            // The section is considered active when it's in the middle 50% of the viewport
            { rootMargin: '-40% 0px -60% 0px', threshold: 0 }
        );

        const sections = ['header', 'part-1', 'part-2', 'part-3'];
        sections.forEach((id) => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });

        return () => {
            sections.forEach((id) => {
                const element = document.getElementById(id);
                if (element) observer.unobserve(element);
            });
        };
    }, [results, onSectionChange]);


    if (results.length === 0) {
        return null;
    }

    return (
        <div className="space-y-8">
            {/* Aggregated Visual Dashboard */}
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
                 <h2 className="text-2xl font-bold text-slate-900 mb-4">Aggregated Dashboard ({results.length} files)</h2>
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                         <h3 className="text-lg font-semibold text-slate-800 mb-4 text-center">Total Duty Summary</h3>
                         <DutyChart dutySummary={aggregatedDutySummary} />
                    </div>
                     <div>
                         <h3 className="text-lg font-semibold text-slate-800 mb-4 text-center">Total Cost & Services Breakdown</h3>
                         <CostChart costData={aggregatedCostServices}/>
                    </div>
                 </div>
            </div>
            
            {/* Individual File Results */}
            <div className="space-y-6">
                {results.map((result, index) => (
                    <FileCard key={result.fileName} result={result} isFirst={index === 0} searchTerm={searchTerm} />
                ))}
            </div>

        </div>
    );
};