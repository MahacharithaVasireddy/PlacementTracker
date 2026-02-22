import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { LoadingSpinner, CategoryBadge } from '../../components/shared/UIComponents';
import { CheckCircle2, AlertCircle, Clock, Target } from 'lucide-react';

const Tasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [completions, setCompletions] = useState({});
    const [loading, setLoading] = useState(true);
    const [togglingId, setTogglingId] = useState(null);

    useEffect(() => {
        if (user) {
            fetchTasksAndCompletions();
        }
    }, [user]);

    const fetchTasksAndCompletions = async () => {
        try {
            // Fetch user profile first to get rollNumber
            const { data: profile } = await supabase.from('profiles').select('roll_number').eq('id', user.id).single();

            // Fetch Tasks
            const { data: tasksData, error: tasksError } = await supabase
                .from('tasks')
                .select(`*, created_by:profiles(name)`)
                .or(`assigned_to.eq.all,assigned_to.eq.${profile?.roll_number}`)
                .order('deadline', { ascending: true });

            if (tasksError) throw tasksError;

            // Fetch Completions for this student
            const { data: completionsData, error: compError } = await supabase
                .from('task_completions')
                .select('task_id')
                .eq('student_id', user.id);

            if (compError) throw compError;

            // Create a lookup map for completions: { taskId: boolean }
            const compMap = {};
            completionsData.forEach(c => {
                compMap[c.task_id] = true;
            });

            setTasks(tasksData);
            setCompletions(compMap);
        } catch (error) {
            toast.error('Failed to load tasks');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const toggleCompletion = async (taskId, isCurrentlyCompleted, taskTitle, taskCategory, taskQuantity, taskUnit) => {
        setTogglingId(taskId);
        try {
            if (isCurrentlyCompleted) {
                // First, find the activity ID associated with this task completion
                // Since we don't store task_id in activities, we'll try to match by description
                const activityDescription = `Completed Task: ${taskTitle}`;
                const { data: matchedActivities } = await supabase
                    .from('activities')
                    .select('id')
                    .match({ student_id: user.id, description: activityDescription })
                    .limit(1);

                if (matchedActivities && matchedActivities.length > 0) {
                    const activityId = matchedActivities[0].id;
                    // Delete the associated activity
                    await supabase
                        .from('activities')
                        .delete()
                        .eq('id', activityId);
                }

                // Remove completion
                const { error } = await supabase
                    .from('task_completions')
                    .delete()
                    .match({ task_id: taskId, student_id: user.id });
                if (error) throw error;

                setCompletions(prev => ({ ...prev, [taskId]: false }));
                toast.success('Task marked as incomplete');
            } else {
                // Add completion
                const { error: compError } = await supabase
                    .from('task_completions')
                    .insert([{ task_id: taskId, student_id: user.id }]);
                if (compError) throw compError;

                // Log an activity for this completion
                const { error: actError } = await supabase
                    .from('activities')
                    .insert([{
                        student_id: user.id,
                        category: taskCategory,
                        description: `Completed Task: ${taskTitle}`,
                        quantity: taskQuantity,
                        unit: taskUnit,
                        date: new Date().toISOString().split('T')[0]
                    }]);

                if (actError) {
                    console.error('Failed to log activity for task completion:', actError);
                    toast.error('Task completed, but failed to log activity.');
                } else {
                    toast.success('Task completed and activity logged! 🎉');
                }

                setCompletions(prev => ({ ...prev, [taskId]: true }));
            }
        } catch (error) {
            toast.error('Failed to update task status');
            console.error(error);
        } finally {
            setTogglingId(null);
        }
    };

    if (loading) return <LoadingSpinner />;

    const isExpired = (deadline) => new Date(deadline) < new Date(new Date().setHours(0, 0, 0, 0));

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                    <CheckCircle2 className="mr-3 text-primary w-8 h-8" />
                    Assigned Tasks & Goals
                </h1>
                <p className="text-gray-500 mt-2">Complete the following targets assigned by your trainers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tasks.length === 0 ? (
                    <div className="col-span-full bg-white p-10 rounded-xl text-center border border-gray-100 shadow-sm">
                        <AlertCircle className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">All Caught Up!</h3>
                        <p className="text-gray-500 mt-1">You have no pending tasks assigned at the moment.</p>
                    </div>
                ) : (
                    tasks.map(task => {
                        const expired = isExpired(task.deadline);
                        const isCompleted = completions[task.id];

                        return (
                            <div
                                key={task.id}
                                className={`bg-white rounded-xl border p-6 shadow-sm transition-all duration-300 relative overflow-hidden ${isCompleted ? 'border-green-200 bg-green-50/20' : expired ? 'opacity-60 border-gray-200 bg-gray-50/50' : 'border-gray-100 hover:-translate-y-1 hover:shadow-md'}`}
                            >
                                {isCompleted && (
                                    <div className="absolute -top-6 -right-6 w-24 h-24 bg-green-100/50 rounded-full blur-2xl pointer-events-none"></div>
                                )}

                                <div className="flex justify-between items-start mb-4 relative z-10">
                                    <CategoryBadge category={task.category} />
                                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${isCompleted ? 'bg-green-100 text-green-700 border-green-200' : expired ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                                        }`}>
                                        {isCompleted ? 'Completed' : expired ? 'Expired' : 'Active'}
                                    </span>
                                </div>

                                <h3 className={`text-lg font-bold mb-2 ${isCompleted ? 'text-green-800 line-through decoration-green-300' : 'text-gray-900'}`}>{task.title}</h3>
                                {task.description && (
                                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{task.description}</p>
                                )}

                                <div className="mt-auto space-y-4 pt-4 border-t border-gray-100 relative z-10">
                                    <div className={`flex items-center justify-between text-sm font-medium p-3 rounded-lg border ${isCompleted ? 'bg-green-50 text-green-700 border-green-100' : 'bg-blue-50/50 text-primary border-blue-100/50'}`}>
                                        <div className="flex items-center">
                                            <Target className="w-4 h-4 mr-2" />
                                            {task.target_quantity} {task.unit}
                                        </div>

                                        <button
                                            onClick={() => toggleCompletion(task.id, isCompleted, task.title, task.category, task.target_quantity, task.unit)}
                                            disabled={togglingId === task.id || (expired && !isCompleted)}
                                            className={`flex items-center px-3 py-1.5 rounded-md text-xs font-bold transition-all ${isCompleted
                                                ? 'bg-green-500 hover:bg-green-600 text-white shadow-sm'
                                                : expired
                                                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                                }`}
                                        >
                                            {togglingId === task.id ? (
                                                <LoadingSpinner className="w-3 h-3 mr-1 border-2" />
                                            ) : (
                                                <CheckCircle2 className={`w-3.5 h-3.5 mr-1 ${isCompleted ? 'text-white' : 'text-green-500'}`} />
                                            )}
                                            {isCompleted ? 'Completed' : 'Mark Done'}
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between text-xs text-gray-500">
                                        <div className="flex items-center">
                                            <Clock className="w-3 h-3 mr-1" />
                                            Due: {new Date(task.deadline).toLocaleDateString()}
                                        </div>
                                        <span>By: {task.created_by?.name || 'Admin'}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default Tasks;
