import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { LoadingSpinner } from '../../components/shared/UIComponents';
import { Download, FileText, BarChart, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { generateAIRecommendations } from '../../lib/aiRecommendation';

const CoordinatorDashboard = () => {
    const [studentsData, setStudentsData] = useState([]);
    const [adminData, setAdminData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // 1. Fetch Students
            const { data: students, error: studentsErr } = await supabase
                .from('profiles')
                .select('*')
                .eq('role', 'student')
                .order('name');

            if (studentsErr) throw studentsErr;

            // 2. Fetch Admins
            const { data: admins, error: adminsErr } = await supabase
                .from('profiles')
                .select('*')
                .eq('role', 'admin')
                .order('name');

            if (adminsErr) throw adminsErr;

            // 3. Fetch Activities for readiness scoring
            const { data: activities, error: actsError } = await supabase
                .from('activities')
                .select('*');

            if (actsError) throw actsError;

            // 4. Fetch Tasks (to see Admin activity)
            const { data: tasks, error: tasksError } = await supabase
                .from('tasks')
                .select('*');

            if (tasksError) throw tasksError;

            // Process Admin Data
            const processedAdmins = admins.map(admin => {
                const adminTasks = tasks.filter(t => t.created_by === admin.id);
                return {
                    ...admin,
                    tasksCreated: adminTasks.length
                };
            });

            // Process Student Data with AI Metrics
            const processedStudents = students.map(student => {
                const studentActs = activities.filter(a => a.student_id === student.id);
                const insights = generateAIRecommendations(studentActs);
                return {
                    ...student,
                    totalActivities: studentActs.length,
                    readinessScore: insights.readinessScore,
                    codingScore: insights.categoryScores.Coding,
                    aptitudeScore: insights.categoryScores.Aptitude,
                    coreScore: insights.categoryScores.Core,
                    softSkillsScore: insights.categoryScores.SoftSkills,
                };
            });

            setAdminData(processedAdmins);
            setStudentsData(processedStudents);
        } catch (error) {
            toast.error('Failed to load coordinator data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const exportToPDF = () => {
        try {
            const doc = new jsPDF('landscape');

            // Header
            doc.setFontSize(22);
            doc.setTextColor(31, 78, 121);
            doc.text('Global Placement Readiness Report', 14, 22);
            doc.setFontSize(11);
            doc.setTextColor(100);
            doc.text(`Generated automatically by Coordinator Module on: ${new Date().toLocaleDateString()}`, 14, 30);

            // Table
            const tableColumn = ["Roll No", "Name", "Branch", "Total Logs", "Coding", "Aptitude", "Core", "Soft Skills", "Readiness (%)"];
            const tableRows = [];

            studentsData.forEach(student => {
                const studentData = [
                    student.roll_number || 'N/A',
                    student.name,
                    student.branch || 'N/A',
                    student.totalActivities,
                    student.codingScore,
                    student.aptitudeScore,
                    student.coreScore,
                    student.softSkillsScore,
                    student.readinessScore
                ];
                tableRows.push(studentData);
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 40,
                theme: 'striped',
                headStyles: { fillColor: [31, 78, 121] },
                styles: { fontSize: 10, cellPadding: 3 },
            });

            doc.save(`Global_Readiness_Report_${new Date().toISOString().split('T')[0]}.pdf`);
            toast.success("PDF Report Exported Successfully!");
        } catch (error) {
            console.error("PDF Export Error:", error);
            toast.error("Failed to export PDF.");
        }
    };

    if (loading) return <LoadingSpinner />;

    // Metrics
    const avgReadiness = studentsData.length ? Math.round(studentsData.reduce((acc, curr) => acc + curr.readinessScore, 0) / studentsData.length) : 0;
    const highlyReady = studentsData.filter(s => s.readinessScore >= 80).length;
    const needsIntervention = studentsData.filter(s => s.readinessScore < 50);

    return (
        <div className="space-y-8 animate-fade-in pb-10">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-8 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-purple-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center">
                        <FileText className="mr-3 text-primary w-8 h-8" />
                        Coordinator Dashboard
                    </h1>
                    <p className="text-gray-500 mt-2 text-lg">Bird's-eye view of Student Readiness and Trainer Activity.</p>
                </div>
                <button
                    onClick={exportToPDF}
                    className="relative z-10 flex items-center px-5 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-sm"
                >
                    <Download className="w-5 h-5 mr-2" />
                    Export Sub-Report
                </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-lg"><BarChart className="w-8 h-8 text-blue-600" /></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Avg. Readiness</p>
                        <h3 className="text-3xl font-bold text-gray-900">{avgReadiness}%</h3>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-lg"><BarChart className="w-8 h-8 text-green-600" /></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Highly Ready (≥80%)</p>
                        <h3 className="text-3xl font-bold text-gray-900">{highlyReady}</h3>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-red-100 p-3 rounded-lg"><BarChart className="w-8 h-8 text-red-600" /></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Need Intervention (&lt;50%)</p>
                        <h3 className="text-3xl font-bold text-gray-900">{needsIntervention.length}</h3>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-purple-100 p-3 rounded-lg"><ShieldCheck className="w-8 h-8 text-purple-600" /></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Active Trainers</p>
                        <h3 className="text-3xl font-bold text-gray-900">{adminData.length}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Admin/Trainer Activity View */}
                <div className="lg:col-span-1 border border-gray-100 bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                        <ShieldCheck className="w-5 h-5 mr-2 text-purple-500" />
                        Trainer Activity
                    </h2>
                    <p className="text-sm text-gray-500 mb-4">Monitor tasks assigned by admins/trainers.</p>

                    <ul className="space-y-4">
                        {adminData.map(admin => (
                            <li key={admin.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg border border-gray-100">
                                <div>
                                    <span className="block font-semibold text-gray-900">{admin.name}</span>
                                    <span className="text-xs text-gray-500">{admin.email}</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-lg font-bold text-purple-600">{admin.tasksCreated}</span>
                                    <span className="text-xs text-gray-500">Tasks assigned</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                    {adminData.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No trainers registered.</p>}
                </div>

                {/* Intervention List */}
                <div className="lg:col-span-2 border border-red-50 bg-white rounded-xl shadow-sm p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full mix-blend-multiply filter blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>
                    <div className="relative z-10">
                        <h2 className="text-xl font-bold text-gray-900 mb-1 flex items-center">
                            Critical Early Intervention List
                        </h2>
                        <p className="text-sm text-gray-500 mb-6">Students scoring below 50% readiness. High priority for mentoring.</p>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Weakest Area</th>
                                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Score</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {needsIntervention.map(student => {
                                        // Find weakest score
                                        const scores = [
                                            { name: 'Coding', val: student.codingScore },
                                            { name: 'Aptitude', val: student.aptitudeScore },
                                            { name: 'Core', val: student.coreScore },
                                            { name: 'Soft Skills', val: student.softSkillsScore }
                                        ];
                                        scores.sort((a, b) => a.val - b.val);
                                        const weakest = scores[0];

                                        return (
                                            <tr key={student.id} className="hover:bg-red-50/50 transition-colors">
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                                    <div className="text-xs text-gray-500">{student.roll_number}</div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{student.branch || '-'}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-medium text-red-600">{weakest.name} ({weakest.val}%)</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-center">
                                                    <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-md bg-red-100 text-red-800">
                                                        {student.readinessScore}%
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                            {needsIntervention.length === 0 && <p className="text-sm text-green-600 text-center py-8 font-medium">All students are scoring above 50% readiness! Great job.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoordinatorDashboard;
