import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const FeeChart = ({ data }) => {
    const chartData = [
        { name: 'Online', value: data.online },
        { name: 'Cash', value: data.cash }
    ];
    const COLORS = ['#3b82f6', '#10b981'];

    return (
        <ResponsiveContainer width="100%" height={150}>
            <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} fill="#8884d8" label>
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
};

export default FeeChart;