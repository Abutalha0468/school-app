import React, { useState, useEffect } from 'react';
import { Users, DollarSign, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { mockData } from '../data/mockData';
import Card from '../components/Card'; // Import the reusable Card component

/**
 * The main dashboard component for the admin panel.
 * Displays key metrics, charts, and quick actions.
 */
const Dashboard = ({ setActivePage, financeData }) => {
    const [totalStudents, setTotalStudents] = useState(0);
    const [totalTeachers] = useState(mockData.academics.teachers.length);
    
    // Memoize financial calculations to prevent re-computation on every render
    const { totalFeesYearly, totalExpensesYearly } = React.useMemo(() => ({
        totalFeesYearly: financeData.fees.yearly.online + financeData.fees.yearly.cash,
        totalExpensesYearly: financeData.expenses.yearly,
    }), [financeData]);

    useEffect(() => {
        // Fetch total student count from the backend
        fetch('http://localhost:5002/api/students/stats/count-by-class')
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(data => {
                // Calculate the sum of students from all classes
                const total = data.reduce((sum, item) => sum + parseInt(item.student_count, 10), 0);
                setTotalStudents(total);
            })
            .catch(error => {
                console.error("Failed to fetch student count:", error);
                // Optionally, set an error state here to display a message to the user
            });
    }, []);

    // Mock data for the monthly overview chart
    const monthlyData = [
        { month: 'Jan', fees: 400000, expenses: 240000 },
        { month: 'Feb', fees: 300000, expenses: 139800 },
        { month: 'Mar', fees: 500000, expenses: 380000 },
        { month: 'Apr', fees: 478000, expenses: 290800 },
        { month: 'May', fees: 589000, expenses: 480000 },
        { month: 'Jun', fees: 439000, expenses: 350000 },
        { month: 'Jul', fees: 449000, expenses: 430000 }
    ];

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Admin Dashboard</h1>
            
            {/* --- Key Metric Cards --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="Total Students" value={totalStudents || 'Loading...'} icon={<Users />} color="bg-blue-500" />
                <Card title="Total Teachers" value={totalTeachers} icon={<Users />} color="bg-green-500" />
                <Card title="Annual Fees Collected" value={`₹${(totalFeesYearly / 100000).toFixed(1)}L`} icon={<DollarSign />} color="bg-indigo-500" />
                <Card title="Annual Expenses" value={`₹${(totalExpensesYearly / 100000).toFixed(1)}L`} icon={<BarChart2 />} color="bg-red-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* --- Monthly Overview Chart --- */}
                <div className="lg:col-span-3 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">Monthly Overview</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="fees" fill="#3b82f6" name="Fees Collected" />
                            <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* --- Quick Actions Panel --- */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">Quick Actions</h2>
                    <div className="space-y-4">
                        <button onClick={() => setActivePage('Students')} className="w-full text-left p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors">Manage Students</button>
                        <button onClick={() => setActivePage('Staff')} className="w-full text-left p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors">Manage Staff</button>
                        <button onClick={() => setActivePage('Finance')} className="w-full text-left p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-green-100 dark:hover:bg-green-900 transition-colors">View Financials</button>
                        <button onClick={() => setActivePage('Transport')} className="w-full text-left p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900 transition-colors">Manage Transport</button>
                        <button onClick={() => setActivePage('Events')} className="w-full text-left p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors">Manage Events</button>
                        <button onClick={() => setActivePage('Academics')} className="w-full text-left p-4 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900 transition-colors">Academic Structure</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
