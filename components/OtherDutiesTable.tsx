import React from 'react';
import { OtherDutiesSection, OtherDutyType } from '../types';

interface OtherDutiesTableProps {
    data: OtherDutiesSection;
}

export const OtherDutiesTable: React.FC<OtherDutiesTableProps> = ({ data }) => {
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-slate-800">
                <thead className="text-xs text-slate-500 uppercase bg-slate-100">
                    <tr>
                        <th scope="col" className="px-4 py-3">Duty Type</th>
                        <th scope="col" className="px-4 py-3">Notn No.</th>
                        <th scope="col" className="px-4 py-3">Notn SNo.</th>
                        <th scope="col" className="px-4 py-3">Rate</th>
                        <th scope="col" className="px-4 py-3">Amount</th>
                        <th scope="col" className="px-4 py-3">Duty Fg</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {Object.entries(data['Duty Types']).map(([dutyType, details]) => (
                        <tr key={dutyType}>
                            <th scope="row" className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                                {dutyType}
                            </th>
                            <td className="px-4 py-3">{(details as OtherDutyType)['Notn No.'] || 'N/A'}</td>
                            <td className="px-4 py-3">{(details as OtherDutyType)['Notn SNo.'] || 'N/A'}</td>
                            <td className="px-4 py-3">{(details as OtherDutyType).Rate || 'N/A'}</td>
                            <td className="px-4 py-3">{(details as OtherDutyType).Amount || 'N/A'}</td>
                            <td className="px-4 py-3">{(details as OtherDutyType)['Duty Fg'] || 'N/A'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};