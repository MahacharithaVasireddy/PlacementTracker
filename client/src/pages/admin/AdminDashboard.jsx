import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { StatCard, LoadingSpinner } from '../../components/shared/UIComponents';
import CohortChart from '../../components/admin/CohortChart';
import Leaderboard from '../../components/admin/Leaderboard';
import RiskDetectionCard from '../../components/admin/RiskDetectionCard';
import { Users, UserX, Activity, BarChart3 } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalStudents: 0,
        activeToday: 0,
        inactiveThisWeek: 0,
        totalActivities: 0
    });
    const [cohortData, setCohortData] = useState([]);
    const [topStudents, setTopStudents] = useState([]);
    const [riskStudents, setRiskStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            // 1. Fetch total students WITH all their data for risk eval
            const { data: allStudents, error: studentsError } = await supabase
                .from('profiles')
                .select('*')
                .eq('role', 'student');

            if (studentsError) throw studentsError;

            // 2. Fetch all activities for the last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const { data: acts, error: actsError } = await supabase
                .from('activities')
                .select('*, profiles!inner(name, roll_number)')
                .gte('date', thirtyDaysAgo.toISOString().split('T')[0]);

            if (actsError) throw actsError;

            const todayStr = new Date().toISOString().split('T')[0];
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            let activeToday = new Set();
            let activeThisWeek = new Set();
            let totalActivitiesCount = acts.length;

            let catTotals = { Coding: 0, Aptitude: 0, Core: 0, SoftSkills: 0 };
            let studentTotals = {};

            acts.forEach(act => {
                if (act.date === todayStr) activeToday.add(act.student_id);
                if (new Date(act.date) >= sevenDaysAgo) activeThisWeek.add(act.student_id);

                catTotals[act.category] += act.quantity;

                if (!studentTotals[act.student_id]) {
                    studentTotals[act.student_id] = { id: act.student_id, name: act.profiles.name, roll_number: act.profiles.roll_number, total: 0 };
                }
                studentTotals[act.student_id].total += 1; // Or quantity, but PRD says "total activities logged" usually means count of logs or total quantity. Let's use count.
            });

            // Evaluate risk using total profile data and recent acts
            const riskList = [];
            const fourteenDaysAgo = new Date();
            fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
            const fourteenStr = fourteenDaysAgo.toISOString().split('T')[0];

            allStudents.forEach(student => {
                const factors = [];

                // Declining streak / 0 streak
                if (student.current_streak === 0 && student.longest_streak > 3) {
                    factors.push("Broken streak (was " + student.longest_streak + ")");
                }

                // Check recent activity count
                const studentActs = acts.filter(a => a.student_id === student.id);
                let actsLast14Days = 0;
                studentActs.forEach(a => {
                    if (new Date(a.date) >= fourteenDaysAgo) actsLast14Days++;
                });

                if (actsLast14Days === 0 && student.last_activity_date) {
                    factors.push("0 activities in 14 days");
                }

                if (factors.length > 0) {
                    riskList.push({
                        ...student,
                        riskFactors: factors
                    });
                }
            });

            setStats({
                totalStudents: allStudents.length,
                activeToday: activeToday.size,
                inactiveThisWeek: allStudents.length - activeThisWeek.size,
                totalActivities: totalActivitiesCount
            });

            setRiskStudents(riskList);

            // Format Cohort Data
            const formattedCohortData = Object.keys(catTotals).map(cat => ({
                category: cat,
                average: allStudents.length > 0 ? Math.round(catTotals[cat] / allStudents.length) : 0
            }));
            setCohortData(formattedCohortData);

            // Format Leaderboard Data
            const sortedStudents = Object.values(studentTotals)
                .sort((a, b) => b.total - a.total)
                .slice(0, 10)
                .map(s => ({ ...s, totalActivities: s.total }));

            setTopStudents(sortedStudents);

        } catch (error) {
            toast.error('Failed to load analytics');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="space-y-8 animate-fade-in pb-10">

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center bg-white rounded-2xl shadow-sm border border-gray-100 p-8 overflow-hidden relative">
                <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center">
                        <BarChart3 className="mr-3 text-primary w-8 h-8" />
                        Admin Analytics
                    </h1>
                    <p className="text-gray-500 mt-2 text-lg">Monitor cohort readiness and track student progress across domains.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon={<Users className="w-8 h-8" />}
                    colorClass="bg-blue-500"
                />
                <StatCard
                    title="Active Today"
                    value={stats.activeToday}
                    icon={<Activity className="w-8 h-8" />}
                    colorClass="bg-green-500"
                />
                <StatCard
                    title="Inactive (7 Days)"
                    value={stats.inactiveThisWeek}
                    icon={<UserX className="w-8 h-8" />}
                    colorClass="bg-orange-500"
                />
                <StatCard
                    title="Total Logs"
                    value={stats.totalActivities}
                    icon={<BarChart3 className="w-8 h-8" />}
                    colorClass="bg-purple-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <CohortChart data={cohortData} />
                    <Leaderboard topStudents={topStudents} />
                </div>
                <div className="lg:col-span-1">
                    <RiskDetectionCard riskStudents={riskStudents} />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
