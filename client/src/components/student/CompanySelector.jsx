import React from 'react';
import { Target } from 'lucide-react';

const companies = [
    { id: 'General', name: 'General IT' },
    { id: 'TCS', name: 'TCS (Ninja/Digital)' },
    { id: 'Infosys', name: 'Infosys' },
    { id: 'Amazon', name: 'Amazon' },
    { id: 'Accenture', name: 'Accenture' },
    { id: 'Deloitte', name: 'Deloitte' }
];

const CompanySelector = ({ selectedCompany, onSelectCompany, saving }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                    <Target className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Target Company Mode</h3>
                    <p className="text-sm text-gray-500">AI Readiness Score adapts to target company focus areas.</p>
                </div>
            </div>

            <div className="relative">
                <select
                    className="block w-full pl-4 pr-10 py-2.5 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-lg shadow-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors disabled:opacity-50"
                    value={selectedCompany || 'General'}
                    onChange={(e) => onSelectCompany(e.target.value)}
                    disabled={saving}
                >
                    {companies.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
                {saving && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-600"></div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CompanySelector;
