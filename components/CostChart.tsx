import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CostAndServices } from '../types';
import { VIBRANT_CHART_COLORS } from '../utils/chartColors';

interface CostChartProps {
    costData: CostAndServices;
}

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  // Only show label if the slice is large enough
  if (percent < 0.05) return null;

  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12} fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white p-2 border border-gray-300 rounded shadow-lg">
        <p className="font-bold">{data.name}</p>
        <p style={{ color: data.payload.fill }}>
          {`Amount: ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(data.value)}`}
        </p>
      </div>
    );
  }
  return null;
};

export const CostChart: React.FC<CostChartProps> = ({ costData }) => {
    const data = Object.entries(costData)
        .map(([key, value]) => {
            const numericValue = parseFloat(String(value).replace(/,/g, ''));
            return {
                name: key.replace(/^\d+\.\s*/, ''), // Clean up the name e.g. "1. C&B" -> "C&B"
                value: isNaN(numericValue) ? 0 : numericValue
            };
        })
        .filter(item => item.value > 0);
    
    if (data.length === 0) {
        return <p className="text-center text-slate-500 h-[300px] flex items-center justify-center">No cost data available to display chart.</p>
    }

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        outerRadius={110}
                        innerRadius={50}
                        fill="#8884d8"
                        dataKey="value"
                        paddingAngle={2}
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={VIBRANT_CHART_COLORS[index % VIBRANT_CHART_COLORS.length]} stroke={'#FFFFFF'} strokeWidth={2}/>
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      iconSize={10}
                      wrapperStyle={{fontSize: '12px', color: '#64748b'}}
                      verticalAlign="bottom"
                      align="center"
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};
