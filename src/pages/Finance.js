import React, { useState, useMemo } from 'react';
import { DollarSign, Bus, Calendar, BarChart2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// Mini Pie Chart for Fee Cards
const FeeChart = ({ data }) => {
    const chartData = [
        { name: 'Online', value: data.online },
        { name: 'Cash', value: data.cash }
    ];
    const COLORS = ['#4A90E2', '#50E3C2']; // New color palette
    return (
        <ResponsiveContainer width="100%" height={50}>
            <PieChart>
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={25} fill="#8884d8">
                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
            </PieChart>
        </ResponsiveContainer>
    );
};

// Main Card Component with new UI
const Card = ({ title, value, icon, children }) => (
    <div className="bg-white p-6 rounded-xl shadow-md flex flex-col justify-between border border-gray-200">
        <div>
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg text-gray-700">{title}</h3>
                <div className="p-2 bg-gray-100 rounded-full text-gray-500">
                    {icon}
                </div>
            </div>
            <p className="text-3xl font-bold mt-2 text-gray-900">{value}</p>
        </div>
        {children && <div className="mt-4">{children}</div>}
    </div>
);

// Date selector component
const DateSelector = ({ selectedDate, onDateChange }) => (
    <div className="flex items-center space-x-2">
        <label htmlFor="date-picker" className="text-gray-600">Select Date:</label>
        <input
            id="date-picker"
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="border rounded-md px-3 py-1 text-gray-800"
        />
    </div>
);

// Year selector component
const YearSelector = ({ selectedYear, onYearChange }) => (
    <div className="flex items-center space-x-2">
        <label htmlFor="year-picker" className="text-gray-600">Select Year:</label>
        <input
            id="year-picker"
            type="number"
            value={selectedYear}
            onChange={(e) => onYearChange(parseInt(e.target.value))}
            className="border rounded-md px-3 py-1 text-gray-800"
        />
    </div>
);

const Finance = ({ financeData, transportExpenses, events }) => {
    const { fees, expenses } = financeData;
    const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    // Filter fees based on selected date
    const dailyFees = useMemo(() => {
        // This is a placeholder for real data filtering. 
        // In a real application, you would filter financeData.fees based on `currentDate`.
        // For this example, we'll just use the default daily data.
        return fees.daily; 
    }, [currentDate, fees.daily]);

    // Calculate total event expenses for the selected year
    const totalEventExpenses = useMemo(() => 
        events.filter(event => new Date(event.date).getFullYear() === currentYear)
              .reduce((sum, event) => sum + event.cost, 0), 
        [events, currentYear]
    );
    
    // Calculate total yearly expenses for the selected year
    const totalYearlyExpenses = useMemo(() => {
        // Placeholder for filtering yearly expenses data based on `currentYear`
        const yearlySchoolExpenses = expenses.yearly; 
        return yearlySchoolExpenses + transportExpenses + totalEventExpenses;
    }, [expenses.yearly, transportExpenses, totalEventExpenses]);

    // Placeholder data for the selected year's fees
    const yearlyFees = useMemo(() => {
        // In a real app, you would filter data for the selected year
        return fees.yearly;
    }, [currentYear, fees.yearly]);

    return (
        <div className="space-y-8 bg-gray-50 p-6 rounded-lg shadow-inner">
            <h1 className="text-3xl font-bold text-gray-800">Financial Overview</h1>
            
            {/* --- Fee Collection Section --- */}
            <div>
                <h2 className="text-2xl font-semibold mb-4 text-gray-800">Fee Collection</h2>
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                    <DateSelector selectedDate={currentDate} onDateChange={setCurrentDate} />
                    <YearSelector selectedYear={currentYear} onYearChange={setCurrentYear} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card 
                        title="Selected Day" 
                        value={`₹${(dailyFees.online + dailyFees.cash).toLocaleString()}`} 
                        icon={<DollarSign />}
                    >
                        <FeeChart data={dailyFees} />
                    </Card>
                    <Card title="Past 7 Days" value={`₹${(fees.weekly.online + fees.weekly.cash).toLocaleString()}`} icon={<DollarSign />}>
                        <FeeChart data={fees.weekly} />
                    </Card>
                    <Card title="This Month" value={`₹${(fees.monthly.online + fees.monthly.cash).toLocaleString()}`} icon={<DollarSign />}>
                        <FeeChart data={fees.monthly} />
                    </Card>
                    <Card 
                        title="Selected Year" 
                        value={`₹${(yearlyFees.online + yearlyFees.cash).toLocaleString()}`} 
                        icon={<DollarSign />}
                    >
                        <FeeChart data={yearlyFees} />
                    </Card>
                </div>
            </div>
            
            {/* --- Expenses Section --- */}
            <div>
                <h2 className="text-2xl font-semibold mb-4 text-gray-800">Expenses</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    <Card title="Total Transport Expenses" value={`₹${transportExpenses.toLocaleString()}`} icon={<Bus />} />
                    <Card title="Event Expenses" value={`₹${totalEventExpenses.toLocaleString()}`} icon={<Calendar />} />
                    <Card title="Monthly School Expenses" value={`₹${expenses.monthly.toLocaleString()}`} icon={<BarChart2 />} />
                    <Card title="Total Annual Expenses" value={`₹${totalYearlyExpenses.toLocaleString()}`} icon={<BarChart2 />}>
                        <div className="text-xs mt-2 text-gray-500 space-y-1">
                            <p>School: ₹{expenses.yearly.toLocaleString()}</p>
                            <p>Transport: ₹{transportExpenses.toLocaleString()}</p>
                            <p>Events: ₹{totalEventExpenses.toLocaleString()}</p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Finance;