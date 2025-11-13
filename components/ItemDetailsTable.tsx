import React from 'react';
import { ItemDetails } from '../types';

interface ItemDetailsTableProps {
    items: ItemDetails;
}

export const ItemDetailsTable: React.FC<ItemDetailsTableProps> = ({ items }) => {
    if (!items || items.length === 0) {
        return <p className="text-slate-500 p-4">No item details found.</p>;
    }
    
    const headers = Object.keys(items[0]).map(key => key.replace(/^\d+\.\s*/, ''));

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-slate-800">
                <thead className="text-xs text-slate-500 uppercase bg-slate-100">
                    <tr>
                        {headers.map(header => (
                            <th key={header} scope="col" className="px-4 py-3">{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {items.map((item, index) => (
                        <tr key={index}>
                            {Object.values(item).map((value, valueIndex) => (
                                <td key={valueIndex} className="px-4 py-3 whitespace-nowrap">
                                    {String(value) || 'N/A'}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};