import React from 'react';
import { supabase } from '../../lib/supabase';
import { toast } from 'react-hot-toast';
import { Trash2, Calendar, LayoutList } from 'lucide-react';
import { CategoryBadge } from '../shared/UIComponents';

const ActivityList = ({ activities, setActivities }) => {

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this activity?')) return;

        try {
            const { error } = await supabase.from('activities').delete().eq('id', id);
            if (error) throw error;

            setActivities(activities.filter(a => a.id !== id));
            toast.success('Activity deleted');
        } catch (error) {
            toast.error('Failed to delete activity');
        }
    };

    if (!activities || activities.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                <LayoutList className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-sm font-medium text-gray-900">No activities found</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by logging your first preparation activity above.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Calendar className="mr-2 text-primary w-5 h-5" />
                    Recent Activities
                </h2>
            </div>
            <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                {activities.map((activity) => (
                    <div key={activity.id} className="p-6 flex items-start justify-between hover:bg-gray-50 transition-colors group">
                        <div className="flex-1 pr-4">
                            <div className="flex items-center space-x-3 mb-1">
                                <CategoryBadge category={activity.category} />
                                <span className="text-xs text-gray-400 font-medium">
                                    {new Date(activity.date).toLocaleDateString(undefined, {
                                        weekday: 'short', month: 'short', day: 'numeric'
                                    })}
                                </span>
                            </div>
                            <p className="text-sm text-gray-800 font-medium mt-2">{activity.description}</p>
                            <p className="text-xs text-secondary font-semibold mt-1">
                                {activity.quantity} {activity.unit}
                            </p>
                        </div>
                        <button
                            onClick={() => handleDelete(activity.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-md hover:bg-red-50 opacity-0 group-hover:opacity-100"
                            title="Delete Activity"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ActivityList;
