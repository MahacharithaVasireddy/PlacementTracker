import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import StudentTasks from './pages/student/Tasks'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminStudents from './pages/admin/Students'
import AdminTasks from './pages/admin/Tasks'
import AdminStudentProfile from './pages/admin/StudentProfile'
import AdminReports from './pages/admin/Reports'
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard'

// Context & Providers
import { AuthProvider, useAuth } from './context/AuthContext'

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading, role } = useAuth();

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!user) return <Navigate to="/login" />;

    // Check if user's role is in the allowed array
    if (allowedRoles && !allowedRoles.includes(role)) {
        // Redirect to their respective dashboard
        if (role === 'admin') return <Navigate to="/admin/dashboard" />;
        if (role === 'coordinator') return <Navigate to="/coordinator/dashboard" />;
        return <Navigate to="/student/dashboard" />;
    }

    return children;
};

// Layout
import Layout from './components/shared/Layout'

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster position="top-right" />
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route path="/" element={<Navigate to="/login" />} />

                    {/* Student Routes */}
                    <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><Layout /></ProtectedRoute>}>
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="tasks" element={<StudentTasks />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Layout /></ProtectedRoute>}>
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="students" element={<AdminStudents />} />
                        <Route path="students/:id" element={<AdminStudentProfile />} />
                        <Route path="tasks" element={<AdminTasks />} />
                        <Route path="reports" element={<AdminReports />} />
                    </Route>

                    {/* Coordinator Routes */}
                    <Route path="/coordinator" element={<ProtectedRoute allowedRoles={['coordinator']}><Layout /></ProtectedRoute>}>
                        <Route path="dashboard" element={<CoordinatorDashboard />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App
