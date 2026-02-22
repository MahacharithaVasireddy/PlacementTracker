import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { PlusCircle } from 'lucide-react';

const ActivityLogForm = ({ onActivityLogged }) => {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        category: 'Coding',
        description: '',
        quantity: '',
        date: new Date().toISOString().split('T')[0]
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

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const quantityNum = parseInt(formData.quantity);
            if (quantityNum <= 0 || quantityNum > 200) {
                throw new Error("Quantity must be between 1 and 200");
            }
            if (formData.description.length < 5) {
                throw new Error("Description must be at least 5 characters");
            }

            const { data, error } = await supabase.from('activities').insert([
                {
                    student_id: user.id,
                    category: formData.category,
                    description: formData.description,
                    quantity: quantityNum,
                    unit: getUnitForCategory(formData.category),
                    date: formData.date
                }
            ]).select();

            if (error) throw error;

            toast.success('Activity logged successfully!');
            setFormData({
                ...formData,
                description: '',
                quantity: ''
            });

            if (onActivityLogged) {
                onActivityLogged(data[0]);
            }
        } catch (error) {
            toast.error(error.message || 'Failed to log activity');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <PlusCircle className="mr-2 text-primary w-5 h-5" />
                Log New Activity
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2 bg-gray-50"
                        >
                            <option value="Coding">Coding</option>
                            <option value="Aptitude">Aptitude</option>
                            <option value="Core">Core Subjects</option>
                            <option value="SoftSkills">Soft Skills</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            max={new Date().toISOString().split('T')[0]}
                            onChange={handleChange}
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2 bg-gray-50"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <input
                        type="text"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder={`e.g., Solved 3 DP problems on LeetCode`}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2 bg-gray-50"
                        required
                        minLength={5}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity ({getUnitForCategory(formData.category)})
                    </label>
                    <div className="flex rounded-md shadow-sm">
                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            min="1"
                            max="200"
                            className="flex-1 rounded-l-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm border p-2 bg-gray-50"
                            required
                        />
                        <span className="inline-flex items-center rounded-r-md border border-l-0 border-gray-300 bg-gray-100 px-3 text-gray-500 sm:text-sm">
                            {getUnitForCategory(formData.category)}
                        </span>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors"
                >
                    {isLoading ? 'Logging...' : 'Log Activity'}
                </button>
            </form>
        </div>
    );
};

export default ActivityLogForm;
