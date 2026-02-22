import React from 'react';
import { Sparkles, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

const AIPerformanceCard = ({ insights }) => {
    if (!insights) return null;

    const { readinessScore, gapAnalysis, suggestions, categoryScores } = insights;

    // Determine color based on score
    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-500';
        if (score >= 50) return 'text-amber-500';
        return 'text-red-500';
    };

    const scoreColorClass = getScoreColor(readinessScore);

    return (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-sm border border-indigo-100 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles className="w-24 h-24 text-indigo-600" />
            </div>

            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                    <div className="bg-indigo-100 p-2 rounded-lg">
                        <Sparkles className="w-6 h-6 text-indigo-600" />
                    </div>
                    <h2 className="text-xl font-bold text-indigo-900">AI Readiness Analysis</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Score Section */}
                    <div className="col-span-1 bg-white rounded-xl p-6 border border-indigo-50 flex flex-col items-center justify-center text-center shadow-sm">
                        <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Readiness Score</span>
                        <div className="relative inline-flex items-center justify-center">
                            <svg className="w-24 h-24 transform -rotate-90">
                                <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100" />
                                <circle
                                    cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent"
                                    strokeDasharray={`${2 * Math.PI * 36}`}
                                    strokeDashoffset={`${2 * Math.PI * 36 * (1 - readinessScore / 100)}`}
                                    className={`${scoreColorClass} transition-all duration-1000 ease-out`}
                                />
                            </svg>
                            <span className={`absolute text-3xl font-extrabold ${scoreColorClass}`}>{readinessScore}</span>
                        </div>
                    </div>

                    {/* Insights & Suggestions Section */}
                    <div className="col-span-1 md:col-span-2 space-y-4">
                        <div className="bg-white rounded-xl p-5 border border-indigo-50 shadow-sm">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center">
                                <TrendingUp className="w-4 h-4 mr-1.5" /> Gap Analysis
                            </h3>
                            <p className="text-gray-700 font-medium leading-relaxed">{gapAnalysis}</p>
                        </div>

                        <div className="bg-white rounded-xl p-5 border border-indigo-50 shadow-sm">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                                <AlertCircle className="w-4 h-4 mr-1.5" /> Recommended Next Steps
                            </h3>
                            <ul className="space-y-2">
                                {suggestions.map((suggestion, index) => (
                                    <li key={index} className="flex items-start text-sm text-gray-700">
                                        <CheckCircle className="w-4 h-4 text-indigo-500 mt-0.5 mr-2 flex-shrink-0" />
                                        <span>{suggestion}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIPerformanceCard;
