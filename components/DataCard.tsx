import React from 'react';

interface DataCardProps {
    label: string;
    value: string | number;
}

const colorClasses = [
    'from-pink-500 to-rose-500',
    'from-purple-500 to-indigo-500',
    'from-cyan-500 to-sky-500',
    'from-emerald-500 to-green-500',
    'from-amber-500 to-orange-500',
];

export const DataCard: React.FC<DataCardProps> = ({ label, value }) => {
    // Simple hash to get a consistent color for a given label
    const colorIndex = label.length % colorClasses.length;

    return (
        <div className="bg-white/50 rounded-xl p-4 relative overflow-hidden shadow-md border border-slate-200/50">
            <div className={`absolute -inset-1 bg-gradient-to-r ${colorClasses[colorIndex]} rounded-xl opacity-20 blur`}></div>
             <div className="relative z-10">
                <p className="text-xs text-slate-500 truncate">{label}</p>
                <p className="text-lg font-bold text-slate-800 truncate" title={String(value)}>{value || 'N/A'}</p>
            </div>
        </div>
    );
};