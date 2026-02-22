import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Mail, Lock, User, Shield, BookOpen, Fingerprint, Activity } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student', // default
        rollNumber: '',
        branch: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (formData.password.length < 8) {
                throw new Error("Password must be at least 8 characters");
            }
            if (formData.role === 'student' && !formData.rollNumber) {
                throw new Error("Roll Number is required for students");
            }

            await register(formData.email, formData.password, {
                name: formData.name,
                role: formData.role,
                rollNumber: formData.rollNumber,
                branch: formData.branch
            });

            toast.success('Registration successful! Check your email or login directly.');
            navigate('/login');
        } catch (error) {
            toast.error(error.message || 'Failed to register');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gradient-to-tr from-indigo-50 to-blue-100 relative overflow-hidden">
            {/* Decorative Blur Orbs */}
            <div className="absolute top-10 right-10 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute bottom-10 left-10 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 tracking-tight">
                    Create Account
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Join the Smart Placement Preparation Tracker
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="bg-white/80 backdrop-blur-xl py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 border border-white/20">
                    <form className="space-y-5" onSubmit={handleSubmit}>

                        {/* Role Selection */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-4">
                            <div
                                onClick={() => setFormData({ ...formData, role: 'student' })}
                                className={`cursor-pointer border rounded-lg p-3 flex flex-col items-center justify-center transition-all ${formData.role === 'student' ? 'border-primary bg-blue-50/50 ring-2 ring-primary/20' : 'border-gray-200 hover:border-blue-300 bg-white'}`}
                            >
                                <BookOpen className={`h-6 w-6 mb-2 ${formData.role === 'student' ? 'text-primary' : 'text-gray-400'}`} />
                                <span className={`text-xs sm:text-sm font-medium text-center ${formData.role === 'student' ? 'text-primary' : 'text-gray-500'}`}>Student</span>
                            </div>
                            <div
                                onClick={() => setFormData({ ...formData, role: 'admin' })}
                                className={`cursor-pointer border rounded-lg p-3 flex flex-col items-center justify-center transition-all ${formData.role === 'admin' ? 'border-primary bg-blue-50/50 ring-2 ring-primary/20' : 'border-gray-200 hover:border-blue-300 bg-white'}`}
                            >
                                <Shield className={`h-6 w-6 mb-2 ${formData.role === 'admin' ? 'text-primary' : 'text-gray-400'}`} />
                                <span className={`text-xs sm:text-sm font-medium text-center ${formData.role === 'admin' ? 'text-primary' : 'text-gray-500'}`}>Trainer / Admin</span>
                            </div>
                            <div
                                onClick={() => setFormData({ ...formData, role: 'coordinator' })}
                                className={`cursor-pointer border rounded-lg p-3 flex flex-col items-center justify-center transition-all ${formData.role === 'coordinator' ? 'border-primary bg-blue-50/50 ring-2 ring-primary/20' : 'border-gray-200 hover:border-blue-300 bg-white'}`}
                            >
                                <Activity className={`h-6 w-6 mb-2 ${formData.role === 'coordinator' ? 'text-primary' : 'text-gray-400'}`} />
                                <span className={`text-xs sm:text-sm font-medium text-center ${formData.role === 'coordinator' ? 'text-primary' : 'text-gray-500'}`}>Coordinator</span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Full Name</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-gray-400" />
                                </div>
                                <input name="name" type="text" required onChange={handleChange} className="pl-10 block w-full sm:text-sm border-gray-300 rounded-lg py-2.5 bg-white/50 border outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="John Doe" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email address</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <input name="email" type="email" required onChange={handleChange} className="pl-10 block w-full sm:text-sm border-gray-300 rounded-lg py-2.5 bg-white/50 border outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="john@example.com" />
                            </div>
                        </div>

                        {formData.role === 'student' && (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Roll Number</label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Fingerprint className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input name="rollNumber" type="text" required onChange={handleChange} className="pl-10 block w-full sm:text-sm border-gray-300 rounded-lg py-2.5 bg-white/50 border outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="21B81A0501" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Branch</label>
                                    <select name="branch" onChange={handleChange} className="mt-1 block w-full sm:text-sm border-gray-300 rounded-lg py-2.5 px-3 bg-white/50 border outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-gray-700">
                                        <option value="">Select Branch</option>
                                        <option value="CSE">CSE</option>
                                        <option value="ECE">ECE</option>
                                        <option value="EEE">EEE</option>
                                        <option value="MECH">MECH</option>
                                        <option value="CIVIL">CIVIL</option>
                                        <option value="IT">IT</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input name="password" type="password" required minLength={8} onChange={handleChange} className="pl-10 block w-full sm:text-sm border-gray-300 rounded-lg py-2.5 bg-white/50 border outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" placeholder="Min 8 characters" />
                            </div>
                        </div>

                        <div>
                            <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all">
                                {isLoading ? <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Register Account'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <span className="text-gray-500">Already have an account? </span>
                        <Link to="/login" className="font-medium text-primary hover:text-primary/80 transition-colors">
                            Sign in instead
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
