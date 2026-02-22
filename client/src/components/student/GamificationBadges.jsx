import React, { useEffect, useState } from 'react';
import { Award, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const GamificationBadges = ({ studentId }) => {
    const [badges, setBadges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (studentId) {
            fetchBadges();
        }
    }, [studentId]);

    const fetchBadges = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('student_badges')
                .select('badge_name')
                .eq('student_id', studentId);

            if (error) throw error;
            setBadges(data.map(b => b.badge_name));
        } catch (error) {
            console.error('Error fetching badges:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex justify-center items-center h-full min-h-[160px]">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        );
    }

    if (badges.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center text-center h-full min-h-[160px]">
                <div className="bg-gray-50 p-3 rounded-full mb-3">
                    <Award className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-gray-500 font-medium">No Badges Yet</h3>
                <p className="text-sm text-gray-400 mt-1">Keep logging activities to earn achievements!</p>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full">
            <div className="flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-orange-500" />
                <h3 className="text-lg font-semibold text-gray-900">Your Achievements</h3>
            </div>

            <div className="flex flex-wrap gap-3">
                {badges.map((badge, idx) => (
                    <div
                        key={idx}
                        className="inline-flex items-center px-4 py-2 rounded-full border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 font-medium text-sm shadow-sm animate-fade-in"
                    >
                        {badge}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GamificationBadges;
