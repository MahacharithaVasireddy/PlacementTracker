import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner, CategoryBadge } from '../../components/shared/UIComponents';
import { ListTodo, Plus, Trash2, Calendar, Target, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Tasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Coding',
        targetQuantity: '',
        deadline: '',
        assignedTo: 'all'
    });

    const getUnitForCategory = (category) => {
        switch (category) {
            case 'Coding': return 'problems';
            case 'Aptitude': return 'hours';
            case 'Core': return 'topics';
            case 'SoftSkills': return 'hours';
            default: return 'problems';
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            // Fetch tasks
            const { data: tasksData, error: tasksError } = await supabase
                .from('tasks')
                .select('*')
                .order('created_at', { ascending: false });

            if (tasksError) throw tasksError;

            // Fetch all completions
            const { data: completionsData, error: compError } = await supabase
                .from('task_completions')
                .select('task_id, student:profiles(name, roll_number)');

            if (compError) throw compError;

            // Group completions by task_id
            const completionsByTask = {};
            completionsData.forEach(c => {
                if (!completionsByTask[c.task_id]) {
                    completionsByTask[c.task_id] = [];
                }
                completionsByTask[c.task_id].push(c.student);
            });

            // Attach completions to tasks
            const tasksWithCompletions = tasksData.map(t => ({
                ...t,
                completed_by: completionsByTask[t.id] || []
            }));

            setTasks(tasksWithCompletions);
        } catch (error) {
            toast.error('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const { data, error } = await supabase.from('tasks').insert([{
                title: formData.title,
                description: formData.description,
                category: formData.category,
                target_quantity: parseInt(formData.targetQuantity),
                unit: getUnitForCategory(formData.category),
                deadline: formData.deadline,
                assigned_to: formData.assignedTo,
                created_by: user.id
            }]).select();

            if (error) throw error;

            setTasks([data[0], ...tasks]);
            toast.success('Task created successfully');
            setIsFormVisible(false);

            // Reset form
            setFormData({
                title: '',
                description: '',
                category: 'Coding',
                targetQuantity: '',
                deadline: '',
                assignedTo: 'all'
            });

        } catch (error) {
            toast.error(error.message || 'Failed to create task');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            const { error } = await supabase.from('tasks').delete().eq('id', id);
            if (error) throw error;
            setTasks(tasks.filter(t => t.id !== id));
            toast.success('Task deleted');
        } catch (error) {
            toast.error('Failed to delete task');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col md:flex-row md:items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                        <ListTodo className="mr-3 text-primary w-8 h-8" />
                        Task Management
                    </h1>
                    <p className="text-gray-500 mt-2">Assign and monitor preparation goals for your students.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button
                        onClick={() => setIsFormVisible(!isFormVisible)}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        {isFormVisible ? 'Cancel Creation' : 'Create New Task'}
                    </button>
                </div>
            </div>

            {isFormVisible && (
                <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 animate-fade-in bg-blue-50/30">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Goal</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2" placeholder="e.g. Solve 10 Array Problems" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select name="category" value={formData.category} onChange={handleChange} className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2">
                                    <option value="Coding">Coding</option>
                                    <option value="Aptitude">Aptitude</option>
                                    <option value="Core">Core Subjects</option>
                                    <option value="SoftSkills">Soft Skills</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Target Quantity ({getUnitForCategory(formData.category)})</label>
                                <input type="number" name="targetQuantity" min="1" required value={formData.targetQuantity} onChange={handleChange} className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                                <input type="date" name="deadline" required value={formData.deadline} min={new Date().toISOString().split('T')[0]} onChange={handleChange} className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                                <input type="text" name="assignedTo" required value={formData.assignedTo} onChange={handleChange} className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2" placeholder="'all' for everyone, or specific roll number (e.g. 21B81A0501)" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} rows="2" className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2" placeholder="Links or extra info..."></textarea>
                            </div>
                        </div>

                        <div className="flex justify-end mt-4">
                            <button disabled={isSubmitting} type="submit" className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50">
                                {isSubmitting ? 'Creating...' : 'Assign Task'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? <LoadingSpinner /> : (
                <div className="grid grid-cols-1 gap-4">
                    {tasks.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-500">
                            No tasks created yet. Click "Create New Task" to start.
                        </div>
                    ) : (
                        tasks.map(task => (
                            <div key={task.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row md:items-start justify-between hover:bg-gray-50 transition-colors">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <CategoryBadge category={task.category} />
                                        <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-gray-600 rounded">
                                            Assigned to: {task.assigned_to === 'all' ? 'All Students' : task.assigned_to}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">{task.title}</h3>
                                    {task.description && <p className="text-sm text-gray-500 mt-1 line-clamp-1">{task.description}</p>}

                                    <div className="flex items-center space-x-6 mt-4 text-sm text-gray-600">
                                        <div className="flex items-center text-primary font-medium">
                                            <Target className="w-4 h-4 mr-1.5" />
                                            {task.target_quantity} {task.unit} target
                                        </div>
                                        <div className="flex items-center">
                                            <Calendar className="w-4 h-4 mr-1.5" />
                                            Due: {new Date(task.deadline).toLocaleDateString()}
                                        </div>
                                    </div>

                                    {/* Completions Section */}
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <div className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                            <Users className="w-4 h-4 mr-1.5 text-green-600" />
                                            Completed By: {task.completed_by?.length || 0} student(s)
                                        </div>
                                        {task.completed_by && task.completed_by.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {task.completed_by.map((student, idx) => (
                                                    <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700 border border-green-200" title={student.roll_number}>
                                                        {student.name}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4 md:mt-0 flex items-center md:flex-col space-x-4 md:space-x-0 md:space-y-2 py-2 md:pl-4">
                                    <button onClick={() => handleDelete(task.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Delete Task">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default Tasks;
