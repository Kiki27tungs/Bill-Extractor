import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DutySummary } from '../types';
import { VIBRANT_CHART_COLORS } from '../utils/chartColors';

interface DutyChartProps {
    dutySummary: DutySummary;
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
});

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-2 border border-gray-300 rounded shadow-lg">
                <p className="font-bold">{label.replace(/\n/g, ' ')}</p>
                <p className="text-indigo-600">{`Amount: ${currencyFormatter.format(payload[0].value)}`}</p>
            </div>
        );
    }
    return null;
};

export const DutyChart: React.FC<DutyChartProps> = ({ dutySummary }) => {
    const dutyKeys: (keyof DutySummary)[] = [
        "1. Basic Customs Duty",
        "2. Countervailing Duty",
        "3. Social Welfare Surcharge",
        "4. IGST",
        "5. GST Compensation Cess",
        "6. Anti-Dumping Duty",
        "7. Safeguard Duty",
        "8. Agriculture Infrastructure Cess"
    ];

    const data = dutyKeys
        .map(key => {
            const valueStr = dutySummary[key] || "0";
            const value = parseFloat(valueStr.replace(/,/g, ''));
            return {
                name: key.split('. ')[1].replace(/ /g, '\n'),
                Amount: isNaN(value) ? 0 : value
            };
        })
        .filter(item => item.Amount > 0);

    if (data.length === 0) {
        return <p className="text-center text-slate-500 h-[300px] flex items-center justify-center">No duty data available to display chart.</p>
    }

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 5 }} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" height={50} />
                    <YAxis
                        tickFormatter={(value) => currencyFormatter.format(value as number).replace('₹', '₹ ')}
                        tick={{ fontSize: 12, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(238, 242, 255, 0.6)' }} />
                    <Bar dataKey="Amount" radius={[4, 4, 0, 0]}>
                         {data.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={VIBRANT_CHART_COLORS[index % VIBRANT_CHART_COLORS.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
