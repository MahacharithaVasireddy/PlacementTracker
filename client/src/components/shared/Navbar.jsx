import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, GraduationCap, LayoutDashboard, ListTodo, Users, BarChart3, FileText } from 'lucide-react';

const Navbar = () => {
    const { user, role, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const studentLinks = [
        { name: 'Dashboard', path: '/student/dashboard', icon: <LayoutDashboard className="w-4 h-4 mr-2" /> },
        { name: 'Tasks', path: '/student/tasks', icon: <ListTodo className="w-4 h-4 mr-2" /> },
    ];

    const adminLinks = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: <BarChart3 className="w-4 h-4 mr-2" /> },
        { name: 'Students', path: '/admin/students', icon: <Users className="w-4 h-4 mr-2" /> },
        { name: 'Tasks', path: '/admin/tasks', icon: <ListTodo className="w-4 h-4 mr-2" /> },
    ];

    const coordinatorLinks = [
        { name: 'Dashboard', path: '/coordinator/dashboard', icon: <FileText className="w-4 h-4 mr-2" /> },
    ];

    const links = role === 'admin' ? adminLinks : (role === 'coordinator' ? coordinatorLinks : studentLinks);

    return (
        <nav className="bg-primary text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center">
                            <GraduationCap className="h-8 w-8 mr-2 text-blue-200" />
                            <span className="font-bold text-xl tracking-tight hidden sm:block">Smart Prep Track</span>
                        </div>
                        <div className="hidden sm:ml-6 sm:flex sm:space-x-4 h-full">
                            {links.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.path}
                                    className="inline-flex items-center px-3 pt-1 border-b-2 border-transparent hover:border-blue-300 text-sm font-medium transition-colors hover:text-blue-100"
                                >
                                    {link.icon}
                                    {link.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-blue-100 hidden md:block">
                            {user?.user_metadata?.name || user?.email}
                        </span>
                        <span className="px-2 py-1 text-xs font-semibold bg-blue-800 text-blue-100 rounded-full uppercase tracking-wider">
                            {role}
                        </span>
                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center p-2 border border-blue-400 rounded-md text-sm font-medium hover:bg-blue-800 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                            title="Logout"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className="sm:hidden border-t border-blue-800 bg-primary/95 backdrop-blur-md pb-2 pt-2 px-2 flex justify-around">
                {links.map((link) => (
                    <Link
                        key={link.name}
                        to={link.path}
                        className="flex flex-col items-center justify-center p-2 rounded-md hover:bg-blue-800 text-sm font-medium transition-colors"
                    >
                        {React.cloneElement(link.icon, { className: 'w-5 h-5 mb-1 mr-0' })}
                        <span className="text-xs">{link.name}</span>
                    </Link>
                ))}
            </div>
        </nav>
    );
};

export default Navbar;
