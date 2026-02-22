import React from 'react';

export const StatCard = ({ title, value, icon, colorClass }) => {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
            <div className={`p-4 rounded-full ${colorClass} bg-opacity-10 text-${colorClass.split('-')[1]}-600`}>
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
        </div>
    );
};

export const CategoryBadge = ({ category }) => {
    const colors = {
        Coding: 'bg-blue-100 text-blue-800 border-blue-200',
        Aptitude: 'bg-green-100 text-green-800 border-green-200',
        Core: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        SoftSkills: 'bg-purple-100 text-purple-800 border-purple-200',
    };

    const selectedClass = colors[category] || 'bg-gray-100 text-gray-800 border-gray-200';

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${selectedClass}`}>
            {category}
        </span>
    );
};

export const LoadingSpinner = () => (
    <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
);
