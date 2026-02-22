import React from 'react';
import { AlertOctagon, TrendingDown, Clock, ChevronRight } from 'lucide-react';

const RiskDetectionCard = ({ riskStudents }) => {
    if (!riskStudents || riskStudents.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full">
                <div className="flex items-center gap-2 mb-4">
                    <AlertOctagon className="w-5 h-5 text-gray-400" />
                    <h3 className="text-lg font-semibold text-gray-900">Predictive Risk Detection</h3>
                </div>
                <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <p className="text-sm text-gray-500 font-medium">No students currently at high risk.</p>
                    <p className="text-xs text-gray-400 mt-1">Everyone is maintaining a healthy activity level.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-red-100 p-6 h-full relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-red-50 rounded-full mix-blend-multiply filter blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2"></div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <AlertOctagon className="w-5 h-5 text-red-500 animate-pulse" />
                        <h3 className="text-lg font-semibold text-gray-900">At-Risk Students</h3>
                    </div>
                    <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                        {riskStudents.length} Detected
                    </span>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {riskStudents.map((student) => (
                        <div key={student.id} className="bg-white border border-red-100 rounded-lg p-4 hover:shadow-md transition-shadow group flex items-start justify-between">
                            <div>
                                <h4 className="font-semibold text-gray-900 text-sm">{student.name}</h4>
                                <p className="text-xs text-gray-500 mb-2">{student.roll_number || 'No Roll No'}</p>

                                <div className="space-y-1">
                                    {student.riskFactors.map((factor, idx) => (
                                        <div key={idx} className="flex items-center text-xs text-red-600 font-medium bg-red-50 px-2 py-0.5 rounded w-fit">
                                            {factor.includes('Streak') ? <TrendingDown className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                                            {factor}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors hidden group-hover:block">
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RiskDetectionCard;
