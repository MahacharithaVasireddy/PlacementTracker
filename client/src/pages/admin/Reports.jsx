import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { LoadingSpinner } from '../../components/shared/UIComponents';
import { Download, FileText, BarChart } from 'lucide-react';
import { toast } from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { generateAIRecommendations } from '../../lib/aiRecommendation';

const Reports = () => {
    const [studentsData, setStudentsData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        try {
            // Fetch all students
            const { data: students, error: studentsErr } = await supabase
                .from('profiles')
                .select('*')
                .eq('role', 'student')
                .order('name');

            if (studentsErr) throw studentsErr;

            // Fetch all activities
            const { data: activities, error: actsError } = await supabase
                .from('activities')
                .select('*');

            if (actsError) throw actsError;

            // Group activities by student and generate readiness scores
            const reportData = students.map(student => {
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

            setStudentsData(reportData);
        } catch (error) {
            toast.error('Failed to load report data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const exportToPDF = () => {
        try {
            const doc = new jsPDF('landscape');

            // Add Title
            doc.setFontSize(20);
            doc.text('Placement Readiness Report', 14, 22);

            // Add Date
            doc.setFontSize(11);
            doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

            // Table Data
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

            doc.autoTable({
                head: [tableColumn],
                body: tableRows,
                startY: 40,
                theme: 'striped',
                headStyles: { fillColor: [31, 78, 121] },
                styles: { fontSize: 10, cellPadding: 3 },
            });

            doc.save(`Placement_Readiness_Report_${new Date().toISOString().split('T')[0]}.pdf`);
            toast.success("PDF Report Exported Successfully!");
        } catch (error) {
            console.error("PDF Export Error:", error);
            toast.error("Failed to export PDF.");
        }
    };

    if (loading) return <LoadingSpinner />;

    // Calculate cohort averages
    const avgReadiness = studentsData.length ? Math.round(studentsData.reduce((acc, curr) => acc + curr.readinessScore, 0) / studentsData.length) : 0;
    const highlyReady = studentsData.filter(s => s.readinessScore >= 80).length;
    const needsIntervention = studentsData.filter(s => s.readinessScore < 50).length;

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center">
                        <FileText className="mr-3 text-primary w-8 h-8" />
                        Cohort Readiness Reports
                    </h1>
                    <p className="text-gray-500 mt-2 text-lg">Bird's-eye view of all student readiness scores and overall batch performance.</p>
                </div>
                <button
                    onClick={exportToPDF}
                    className="flex items-center px-5 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-sm"
                >
                    <Download className="w-5 h-5 mr-2" />
                    Export to PDF
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-lg"><BarChart className="w-8 h-8 text-blue-600" /></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Avg. Readiness Score</p>
                        <h3 className="text-3xl font-bold text-gray-900">{avgReadiness}%</h3>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-lg"><BarChart className="w-8 h-8 text-green-600" /></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Highly Ready (≥80%)</p>
                        <h3 className="text-3xl font-bold text-gray-900">{highlyReady} <span className="text-sm text-gray-500 font-normal">Students</span></h3>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="bg-red-100 p-3 rounded-lg"><BarChart className="w-8 h-8 text-red-600" /></div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Needs Intervention (&lt;50%)</p>
                        <h3 className="text-3xl font-bold text-gray-900">{needsIntervention} <span className="text-sm text-gray-500 font-normal">Students</span></h3>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Info</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branch</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Coding</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aptitude</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Core</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Soft Skills</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Overall Readiness</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {studentsData.map((student) => (
                                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                                <div className="text-sm text-gray-500">{student.roll_number}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {student.branch || '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-blue-600">
                                        {student.codingScore}%
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-green-600">
                                        {student.aptitudeScore}%
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-amber-600">
                                        {student.coreScore}%
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-purple-600">
                                        {student.softSkillsScore}%
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                                            ${student.readinessScore >= 80 ? 'bg-green-100 text-green-800' :
                                                student.readinessScore >= 50 ? 'bg-amber-100 text-amber-800' :
                                                    'bg-red-100 text-red-800'}
                                        `}>
                                            {student.readinessScore}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
