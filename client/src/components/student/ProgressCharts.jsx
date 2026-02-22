import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { PieChart as PieChartIcon, BarChart3 } from 'lucide-react';

const COLORS = {
    Coding: '#3B82F6', // blue
    Aptitude: '#10B981', // green
    Core: '#F59E0B', // amber
    SoftSkills: '#8B5CF6' // purple
};

export const WeeklyBarChart = ({ data }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <BarChart3 className="mr-2 text-primary w-5 h-5" />
                Weekly Activity Volume
            </h2>
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                        <Tooltip
                            cursor={{ fill: '#F3F4F6' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                        <Bar dataKey="Coding" stackId="a" fill={COLORS.Coding} radius={[0, 0, 4, 4]} />
                        <Bar dataKey="Aptitude" stackId="a" fill={COLORS.Aptitude} />
                        <Bar dataKey="Core" stackId="a" fill={COLORS.Core} />
                        <Bar dataKey="SoftSkills" stackId="a" fill={COLORS.SoftSkills} radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export const CategoryPieChart = ({ data }) => {
    const pieData = Object.entries(data).map(([key, value]) => ({ name: key, value }));

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <PieChartIcon className="mr-2 text-primary w-5 h-5" />
                Category Distribution
            </h2>
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        />
                        <Legend iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export const CategoryProgressBars = ({ data, targets }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Weekly Targets Progress</h2>
            {Object.keys(COLORS).map(category => {
                const current = data[category] || 0;
                const target = targets[category] || 10; // Default fallback target
                const percentage = Math.min(100, Math.round((current / target) * 100)) || 0;

                return (
                    <div key={category}>
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-semibold text-gray-700">{category}</span>
                            <span className="text-xs font-medium text-gray-500">{current} / {target}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                            <div
                                className="h-2.5 rounded-full transition-all duration-1000 ease-out"
                                style={{ width: `${percentage}%`, backgroundColor: COLORS[category] }}
                            ></div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
