import React from 'react';
import { Trophy, Medal } from 'lucide-react';
import { Link } from 'react-router-dom';

const Leaderboard = ({ topStudents }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-hidden">
            <div className="flex items-center mb-6">
                <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                    <Trophy className="w-5 h-5 text-yellow-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Top Performers (30 Days)</h2>
            </div>

            <div className="space-y-4">
                {topStudents.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">No activities logged yet.</p>
                ) : (
                    topStudents.map((student, index) => (
                        <div key={student.id} className="flex items-center bg-gray-50/50 p-3 rounded-lg border border-gray-100 transition-colors hover:bg-gray-50">
                            <div className="flex-shrink-0 w-8 flex justify-center">
                                {index === 0 ? <Medal className="w-6 h-6 text-yellow-500" /> :
                                    index === 1 ? <Medal className="w-6 h-6 text-gray-400" /> :
                                        index === 2 ? <Medal className="w-6 h-6 text-amber-600" /> :
                                            <span className="text-sm font-bold text-gray-400">#{index + 1}</span>}
                            </div>
                            <div className="ml-4 flex-1">
                                <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                                    <Link to={`/admin/students/${student.id}`} className="hover:text-primary transition-colors">
                                        {student.name}
                                    </Link>
                                </p>
                                <p className="text-xs text-gray-500">{student.roll_number || 'N/A'}</p>
                            </div>
                            <div className="ml-2 bg-blue-50 text-primary px-3 py-1 rounded-full text-sm font-bold">
                                {student.totalActivities}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Leaderboard;
