import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import ActivityLogForm from '../components/student/ActivityLogForm';
import ActivityList from '../components/student/ActivityList';
import { WeeklyBarChart, CategoryPieChart, CategoryProgressBars } from '../components/student/ProgressCharts';
import { StatCard, LoadingSpinner } from '../components/shared/UIComponents';
import { Flame, Target, Award, PlusCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { generateAIRecommendations } from '../lib/aiRecommendation';
import { checkAndAwardBadges, updateStreakOnNewActivity } from '../lib/badgeEngine';
import AIPerformanceCard from '../components/student/AIPerformanceCard';
import CompanySelector from '../components/student/CompanySelector';
import GamificationBadges from '../components/student/GamificationBadges';

const Dashboard = () => {
    const { user } = useAuth();
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    // Stats Data
    const [stats, setStats] = useState({
        todayCount: 0,
        totalQuantity: 0,
        streak: 0,
    });
    const [profile, setProfile] = useState(null);
    const [targetCompany, setTargetCompany] = useState('General');
    const [savingCompany, setSavingCompany] = useState(false);
    const [badgesTrigger, setBadgesTrigger] = useState(0);

    // Chart Data
    const [weeklyData, setWeeklyData] = useState([]);
    const [categoryTotals, setCategoryTotals] = useState({ Coding: 0, Aptitude: 0, Core: 0, SoftSkills: 0 });
    const [aiInsights, setAiInsights] = useState(null);

    useEffect(() => {
        if (user) {
            fetchActivities();
        }
    }, [user]);

    const fetchActivities = async () => {
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            // Fetch profile data
            const { data: profData, error: profErr } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            if (profErr) throw profErr;

            setProfile(profData);
            if (profData.target_company) {
                setTargetCompany(profData.target_company);
            }

            const { data, error } = await supabase
                .from('activities')
                .select('*')
                .eq('student_id', user.id)
                .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
                .order('date', { ascending: false })
                .order('created_at', { ascending: false });

            if (error) throw error;
            setActivities(data);
            processDashboardData(data, profData, profData.target_company || 'General');
        } catch (error) {
            toast.error('Failed to load dashboard data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const processDashboardData = (data, pData = profile, tCompany = targetCompany) => {
        const todayStr = new Date().toISOString().split('T')[0];

        // Process Stats
        let todayCount = 0;
        let totalQuantity = 0;
        const catTotals = { Coding: 0, Aptitude: 0, Core: 0, SoftSkills: 0 };

        // Real Streak from DB, fallback to simple calculate
        let currentStreak = pData?.current_streak || 0;
        const activeDates = new Set(data.map(a => a.date));

        // Support continuing streak from today or yesterday
        let yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (activeDates.has(todayStr) || activeDates.has(yesterdayStr)) {
            let streakDate = activeDates.has(todayStr) ? new Date() : yesterday;
            while (true) {
                const dStr = streakDate.toISOString().split('T')[0];
                if (activeDates.has(dStr)) {
                    currentStreak++;
                    streakDate.setDate(streakDate.getDate() - 1);
                } else {
                    break;
                }
            }
        }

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
            if (act.date === todayStr) todayCount++;
            totalQuantity += act.quantity;

            if (catTotals[act.category]) {
                catTotals[act.category] += act.quantity;
            } else {
                catTotals[act.category] = act.quantity;
            }

            // Only add to weekly chart if it's within the last 7 days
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

        setStats({ todayCount, totalQuantity, streak: currentStreak });
        setCategoryTotals(catTotals);
        setWeeklyData(Object.values(weekMap));

        // Generate AI Recommendations using company and streak info
        const insights = generateAIRecommendations(data, tCompany, pData || {});
        setAiInsights(insights);
    };

    const handleSelectCompany = async (companyId) => {
        setSavingCompany(true);
        setTargetCompany(companyId);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ target_company: companyId })
                .eq('id', user.id);
            if (error) throw error;
            toast.success(`Target company updated to ${companyId}`);
            // Re-process to update recommendations
            processDashboardData(activities, profile, companyId);
        } catch (err) {
            console.error(err);
            toast.error('Failed to change company.');
        } finally {
            setSavingCompany(false);
        }
    }

    const handleActivityLogged = async (newActivity) => {
        const newActivities = [newActivity, ...activities];
        setActivities(newActivities);

        // Update Streak
        const updatedProfileVals = await updateStreakOnNewActivity(user.id, profile || {}, newActivity.date);
        let currentProfile = profile;
        if (updatedProfileVals) {
            currentProfile = { ...profile, ...updatedProfileVals };
            setProfile(currentProfile);
            if (updatedProfileVals.current_streak > (profile?.current_streak || 0)) {
                toast.success(`🔥 Streak updated to ${updatedProfileVals.current_streak}!`, { icon: '🔥' });
            }
        }

        // Process instantly
        processDashboardData(newActivities, currentProfile, targetCompany);

        // Award Badges background loop
        const earned = await checkAndAwardBadges(user.id, currentProfile || {}, newActivities);
        if (earned && earned.length > 0) {
            earned.forEach(b => toast.success(`Achievement Unlocked: ${b}`, { duration: 5000 }));
            setBadgesTrigger(prev => prev + 1); // reload badges panel
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="space-y-8 animate-fade-in pb-10">

            {/* Header */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center bg-white rounded-2xl shadow-sm border border-gray-100 p-8 overflow-hidden relative">
                <div className="absolute right-0 top-0 w-64 h-64 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10 flex flex-col justify-center">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Journey Dashboard</h1>
                    <p className="text-gray-500 mt-2 text-lg">Stay consistent and track your placement readiness.</p>
                </div>
                <div className="relative z-10 lg:justify-self-end">
                    <CompanySelector
                        selectedCompany={targetCompany}
                        onSelectCompany={handleSelectCompany}
                        saving={savingCompany}
                    />
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Activities Today"
                    value={stats.todayCount}
                    icon={<PlusCircle className="w-8 h-8" />}
                    colorClass="bg-blue-500"
                />
                <StatCard
                    title="Current Streak"
                    value={`${stats.streak} Days`}
                    icon={<Flame className="w-8 h-8" />}
                    colorClass="bg-orange-500"
                />
                <StatCard
                    title="Total Output"
                    value={stats.totalQuantity}
                    icon={<Award className="w-8 h-8" />}
                    colorClass="bg-green-500"
                />
            </div>

            <div className="mb-4">
                <AIPerformanceCard insights={aiInsights} />
            </div>

            <div className="mb-8">
                <GamificationBadges studentId={user.id} key={badgesTrigger} />
            </div>

            {/* Log Activity and Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                    <ActivityLogForm onActivityLogged={handleActivityLogged} />
                    <CategoryProgressBars
                        data={categoryTotals}
                        targets={{ Coding: 50, Aptitude: 10, Core: 5, SoftSkills: 5 }}
                    />
                </div>
                <div className="lg:col-span-2 space-y-8">
                    <WeeklyBarChart data={weeklyData} />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <CategoryPieChart data={categoryTotals} />
                        <ActivityList activities={activities} setActivities={setActivities} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
