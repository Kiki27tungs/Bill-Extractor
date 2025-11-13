import React from 'react';

interface DataTableProps {
    data: Record<string, any>;
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
                <tbody className="divide-y divide-slate-200">
                    {Object.entries(data).map(([key, value]) => (
                        <tr key={key}>
                            <th scope="row" className="px-4 py-3 font-medium text-slate-600 whitespace-nowrap w-2/5">
                                {key}
                            </th>
                            <td className="px-4 py-3 text-slate-800 break-words">
                                {String(value) || 'N/A'}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};