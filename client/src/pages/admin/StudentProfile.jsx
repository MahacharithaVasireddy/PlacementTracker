import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { LoadingSpinner, StatCard } from '../../components/shared/UIComponents';
import { WeeklyBarChart, CategoryPieChart } from '../../components/student/ProgressCharts';
import ActivityList from '../../components/student/ActivityList';
import { ArrowLeft, User, Mail, Fingerprint, MapPin, Award, Activity } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { generateAIRecommendations } from '../../lib/aiRecommendation';
import AIPerformanceCard from '../../components/student/AIPerformanceCard';

const StudentProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    // Chart Data
    const [weeklyData, setWeeklyData] = useState([]);
    const [categoryTotals, setCategoryTotals] = useState({});
    const [aiInsights, setAiInsights] = useState(null);

    useEffect(() => {
        fetchStudentData();
    }, [id]);

    const fetchStudentData = async () => {
        try {
            // Fetch Profile
            const { data: profile, error: profileErr } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', id)
                .single();

            if (profileErr) throw profileErr;
            setStudent(profile);

            // Fetch Activities
            const { data: acts, error: actsError } = await supabase
                .from('activities')
                .select('*')
                .eq('student_id', id)
                .order('date', { ascending: false });

            if (actsError) throw actsError;
            setActivities(acts);
            processChartData(acts);

        } catch (error) {
            toast.error('Failed to load student profile');
            navigate('/admin/students');
        } finally {
            setLoading(false);
        }
    };

    const processChartData = (data) => {
        // Shared processing logic similar to Dashboard.jsx
        const catTotals = { Coding: 0, Aptitude: 0, Core: 0, SoftSkills: 0 };

        // Weekly Chart Data (Mon-Sun)
        const weekMap = { Mon: {}, Tue: {}, Wed: {}, Thu: {}, Fri: {}, Sat: {}, Sun: {} };
        const getDayName = (dateStr) => {
            return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
        };

        // Initialize map
        Object.keys(weekMap).forEach(day => {
            weekMap[day] = { name: day, Coding: 0, Aptitude: 0, Core: 0, SoftSkills: 0 };
        });

        data.forEach(act => {
            catTotals[act.category] += act.quantity;

            const actDate = new Date(act.date);
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            if (actDate >= sevenDaysAgo) {
                const day = getDayName(act.date);
                if (weekMap[day]) {
                    weekMap[day][act.category] += act.quantity;
                }
            }
        });

        setCategoryTotals(catTotals);
        setWeeklyData(Object.values(weekMap));

        // Generate AI Recommendations
        const insights = generateAIRecommendations(data);
        setAiInsights(insights);
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Roster
            </button>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                    <div className="h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center text-primary text-3xl font-bold shadow-inner border-4 border-white ring-2 ring-blue-50">
                        {student.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                        <h1 className="text-3xl font-extrabold text-gray-900">{student.name}</h1>
                        <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                            <span className="flex items-center"><Mail className="w-4 h-4 mr-1.5 text-gray-400" />{student.email}</span>
                            <span className="flex items-center"><Fingerprint className="w-4 h-4 mr-1.5 text-gray-400" />{student.roll_number || 'N/A'}</span>
                            <span className="flex items-center"><MapPin className="w-4 h-4 mr-1.5 text-gray-400" />{student.branch || 'N/A'}</span>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-blue-50 p-4 rounded-xl text-center min-w-[100px]">
                            <span className="block text-2xl font-bold text-primary">{activities.length}</span>
                            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Logs</span>
                        </div>
                        <div className="bg-green-50 p-4 rounded-xl text-center min-w-[100px]">
                            <span className="block text-2xl font-bold text-green-600">
                                {Object.values(categoryTotals).reduce((a, b) => a + b, 0)}
                            </span>
                            <span className="text-xs font-semibold text-green-600 uppercase tracking-wider">Total Output</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Insights Card */}
            <div>
                <AIPerformanceCard insights={aiInsights} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <WeeklyBarChart data={weeklyData} />
                <CategoryPieChart data={categoryTotals} />
            </div>

            <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Activity className="w-6 h-6 mr-2 text-primary" />
                    Detailed Activity History
                </h2>
                <ActivityList activities={activities} setActivities={setActivities} />
            </div>

        </div>
    );
};

export default StudentProfile;
