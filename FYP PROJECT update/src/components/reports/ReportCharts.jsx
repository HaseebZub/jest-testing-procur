import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const ReportCharts = ({ spendData: propData }) => {
    const defaultData = [
        { name: 'IT Hardware', budget: 4000, spend: 2400 },
        { name: 'Software', budget: 3000, spend: 1398 },
        { name: 'Logistics', budget: 2000, spend: 9800 },
        { name: 'Office', budget: 2780, spend: 3908 },
        { name: 'Marketing', budget: 1890, spend: 4800 },
    ];
    const spendData = (propData && propData.length > 0) ? propData : defaultData;

    const riskData = [
        { subject: 'Financial', A: 120, fullMark: 150 },
        { subject: 'Operational', A: 98, fullMark: 150 },
        { subject: 'Geopolitical', A: 86, fullMark: 150 },
        { subject: 'Compliance', A: 99, fullMark: 150 },
        { subject: 'Reputational', A: 85, fullMark: 150 },
        { subject: 'Cyber', A: 65, fullMark: 150 },
    ];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Spend vs Budget Bar Chart */}
            <div className="glass-card min-h-[400px] flex flex-col">
                <h3 className="card-title mb-4">Budget vs. Actual Spend</h3>
                <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={spendData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                            <XAxis dataKey="name" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Bar dataKey="budget" name="Allocated Budget" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="spend" name="Actual Spend" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Risk Distribution Radar Chart */}
            <div className="glass-card min-h-[400px] flex flex-col">
                <h3 className="card-title mb-4">Risk Category Distribution</h3>
                <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={riskData}>
                            <PolarGrid stroke="rgba(255,255,255,0.1)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                            <Radar
                                name="Risk Score"
                                dataKey="A"
                                stroke="#ef4444"
                                fill="#ef4444"
                                fillOpacity={0.3}
                            />
                            <Legend wrapperStyle={{ color: '#fff' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default ReportCharts;
