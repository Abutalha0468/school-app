import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Bus, Users, DollarSign, XCircle, Route as RouteIcon, User, PlusCircle, Trash } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

// --- Mock Data (Replaces Backend API) ---
const mockBusesData = [
    {
        id: 1,
        busNo: 'BUS-001',
        route: 'City Center - North Suburbs',
        routeFee: 1200,
        students: [
            { id: 101, name: 'Riya Sharma', class: '8', section: 'A', rollNo: '12' },
            { id: 102, name: 'Aarav Patel', class: '9', section: 'B', rollNo: '5' },
        ],
        teachers: [{ id: 201, name: 'Mr. Verma' }],
        driver: { name: 'Suresh Kumar', salary: '18000', history: [{ id: 301, amount: 18000, date: '2023-10-01', status: 'Paid' }] },
        attender: { name: 'Mina Devi', salary: '12000', history: [{ id: 401, amount: 12000, date: '2023-10-01', status: 'Paid' }] },
        expenses: [
            { id: 501, name: 'Fuel', cost: 7000, date: '2023-10-15' },
            { id: 502, name: 'Maintenance', cost: 3500, date: '2023-10-20' },
        ],
    },
    {
        id: 2,
        busNo: 'BUS-002',
        route: 'East District - West End',
        routeFee: 1500,
        students: [
            { id: 103, name: 'Priya Singh', class: '10', section: 'C', rollNo: '21' },
        ],
        teachers: [],
        driver: { name: 'Ramesh Yadav', salary: '19000', history: [] },
        attender: { name: 'Sunita Kumari', salary: '12500', history: [] },
        expenses: [
            { id: 503, name: 'Tire Change', cost: 8000, date: '2023-09-25' },
        ],
    },
];

// --- UI Components ---

function TransportDashboardHeader({ stats }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
            <StatCard icon={<Bus />} title="Total Buses" value={stats.totalBuses} color="blue" />
            <StatCard icon={<Users />} title="Total Students" value={stats.totalStudents} color="green" />
            <StatCard icon={<Users />} title="Total Teachers" value={stats.totalTeachers} color="purple" />
            <StatCard icon={<DollarSign />} title="Total Fees Collected" value={`₹${stats.totalFeesCollected.toLocaleString()}`} color="amber" />
        </div>
    );
}

function StatCard({ icon, title, value, color }) {
    const colors = {
        blue: 'from-blue-500 to-blue-400 text-white',
        green: 'from-green-500 to-green-400 text-white',
        purple: 'from-purple-500 to-purple-400 text-white',
        amber: 'from-amber-500 to-amber-400 text-white',
    };
    return (
        <div className={`bg-gradient-to-br ${colors[color]} p-6 rounded-xl shadow-lg flex items-center gap-6`}>
            <div className="bg-white/20 p-4 rounded-full">{React.cloneElement(icon, { className: "w-8 h-8" })}</div>
            <div>
                <p className="text-lg font-medium opacity-90">{title}</p>
                <p className="text-4xl font-bold">{value}</p>
            </div>
        </div>
    );
}

function BusCard({ bus, onSelect }) {
    const totalBusExpenses = useMemo(() => {
        return bus.expenses.reduce((sum, ex) => sum + (Number(ex.cost) || 0), 0);
    }, [bus.expenses]);

    return (
        <div onClick={onSelect} className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border border-slate-200 dark:border-gray-700 overflow-hidden transform hover:-translate-y-1">
            <div className="p-5">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-xl text-slate-800 dark:text-gray-100">{bus.busNo}</h3>
                    <div className="bg-blue-100 p-2 rounded-lg"><Bus className="text-blue-600"/></div>
                </div>
                <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-gray-400 flex items-center gap-2"><Users className="w-5 h-5"/> Students</span>
                        <span className="font-bold text-lg text-slate-700 dark:text-gray-200">{bus.students.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-gray-400 flex items-center gap-2"><Users className="w-5 h-5"/> Teachers</span>
                        <span className="font-bold text-lg text-slate-700 dark:text-gray-200">{bus.teachers.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-gray-400 flex items-center gap-2"><DollarSign className="w-5 h-5"/> Bus Expenses</span>
                        <span className="font-semibold bg-orange-100 text-orange-800 px-3 py-1 rounded-full">₹{totalBusExpenses.toFixed(2)}</span>
                    </div>
                </div>
            </div>
            <div className="bg-slate-50 dark:bg-gray-700 px-5 py-3 text-center text-blue-600 font-semibold text-sm border-t border-slate-200 dark:border-gray-600">
                Manage Bus
            </div>
        </div>
    );
}

function OverallStats({ totalExpenses, chartData, colors, selectedYear, setSelectedYear, selectedMonth, setSelectedMonth, availableYears, availableMonths }) {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border border-slate-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-gray-100">Overall Fleet Statistics</h2>
                <div className="flex items-center gap-2 flex-wrap">
                    <select value={selectedYear} onChange={e => { setSelectedYear(e.target.value); setSelectedMonth('all'); }} className="p-2 border border-slate-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500">
                        <option value="all">All Years</option>
                        {availableYears.map(year => <option key={year} value={year}>{year}</option>)}
                    </select>
                    {selectedYear !== 'all' && (
                        <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="p-2 border border-slate-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500">
                            <option value="all">All Months</option>
                            {availableMonths.map(month => <option key={month} value={month}>{month}</option>)}
                        </select>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="text-center p-8 bg-slate-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-slate-500 dark:text-gray-400 text-lg">Total Combined Expenses</p>
                    <p className="text-5xl font-bold text-blue-600 dark:text-blue-400 my-2">₹{totalExpenses.toLocaleString()}</p>
                    <p className="text-sm text-slate-400 dark:text-gray-500 capitalize">
                        {selectedYear === 'all' ? 'All Time' : `${selectedMonth} ${selectedYear}`}
                    </p>
                </div>
                <div className="w-full h-[300px] flex items-center justify-center">
                    {chartData.length > 0 ? (
                        <PieChart width={400} height={300}>
                            <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                                return (
                                    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                                        {`${(percent * 100).toFixed(0)}%`}
                                    </text>
                                );
                            }}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                            <Legend />
                        </PieChart>
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-400 dark:text-gray-500">No expense data for this period.</div>
                    )}
                </div>
            </div>
        </div>
    );
}

function BusDetailView({ bus, onClose, updateBusData, onDelete, setModal, allStudents, allTeachers }) {
    const [localBus, setLocalBus] = useState(bus);
    const [passengerModal, setPassengerModal] = useState({ isOpen: false, type: 'students' });

    const handleInputChange = (e, section, field) => {
        const { value } = e.target;
        if (section) {
            setLocalBus(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
        } else {
            setLocalBus(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleAddExpense = (e) => {
        e.preventDefault();
        const { expenseName, expenseCost, expenseDate } = e.target.elements;
        if (!expenseName.value || !expenseCost.value || !expenseDate.value) {
            setModal({ isOpen: true, title: "Input Error", message: "Please fill all expense fields.", onConfirm: () => setModal({isOpen: false}) });
            return;
        }
        const newExpense = {
            id: Date.now(),
            name: expenseName.value,
            cost: parseFloat(expenseCost.value),
            date: expenseDate.value,
        };
        setLocalBus(prev => ({ ...prev, expenses: [...prev.expenses, newExpense] }));
        e.target.reset();
    };

    const handlePayment = (type) => {
        const person = localBus[type];
        const amount = parseFloat(person.salary);
        if (!person.name || !amount || amount <= 0) {
            setModal({ isOpen: true, title: "Input Error", message: `Please provide a valid name and salary for the ${type}.`, onConfirm: () => setModal({isOpen: false}) });
            return;
        }
        const newHistory = {
            id: Date.now(),
            amount: amount,
            date: new Date().toISOString().split('T')[0],
            status: 'Paid',
        };
        setLocalBus(prev => ({ ...prev, [type]: { ...prev[type], history: [...prev[type].history, newHistory] } }));
    };

    const handleDeleteSalaryPayment = (paymentId, personType) => {
        setModal({
            isOpen: true,
            title: "Confirm Deletion",
            message: "Are you sure you want to remove this salary payment?",
            onConfirm: () => {
                setLocalBus(prev => ({
                    ...prev,
                    [personType]: {
                        ...prev[personType],
                        history: prev[personType].history.filter(p => p.id !== paymentId),
                    }
                }));
                setModal({ isOpen: false });
            }
        });
    };

    const handleSaveChanges = () => {
        updateBusData(bus.id, localBus);
        onClose();
    };

    const handleAddPassengers = (newPassengers) => {
        setLocalBus(prev => ({
            ...prev,
            [passengerModal.type]: [...prev[passengerModal.type], ...newPassengers]
        }));
    };

    const handleDeletePassenger = (passengerId) => {
        const type = passengerModal.type;
        setLocalBus(prev => ({
            ...prev,
            [type]: prev[type].filter(p => p.id !== passengerId)
        }));
    };

    return (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg p-6 rounded-2xl shadow-2xl relative animate-fade-in border border-slate-200 dark:border-gray-700">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-red-600 transition">
                <XCircle className="w-8 h-8" />
            </button>
            <h2 className="text-3xl font-bold mb-6 text-slate-800 dark:text-gray-100 border-b border-slate-200 dark:border-gray-700 pb-4">Manage {bus.busNo}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <Section title="Staff Management">
                        <StaffMember type="driver" person={localBus.driver} handleInputChange={(e, field) => handleInputChange(e, 'driver', field)} handlePayment={handlePayment} />
                        <StaffMember type="attender" person={localBus.attender} handleInputChange={(e, field) => handleInputChange(e, 'attender', field)} handlePayment={handlePayment} />
                    </Section>
                    <Section title="Route & Fees">
                        <Input label="Bus Route" type="text" value={localBus.route} onChange={(e) => handleInputChange(e, null, 'route')} icon={<RouteIcon className="w-5 h-5 text-slate-400"/>} placeholder="e.g., Downtown to Uptown" />
                        <Input label="Route Fees (₹)" type="number" value={localBus.routeFee || ''} onChange={(e) => handleInputChange(e, null, 'routeFee')} placeholder="e.g., 1500" />
                    </Section>
                    <Section title="Passenger Management">
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => setPassengerModal({isOpen: true, type: 'students'})} className="bg-green-100 text-green-800 font-bold py-3 px-4 rounded-lg hover:bg-green-200 transition flex items-center justify-center gap-2">
                                <Users/> Manage Students ({localBus.students.length})
                            </button>
                            <button onClick={() => setPassengerModal({isOpen: true, type: 'teachers'})} className="bg-purple-100 text-purple-800 font-bold py-3 px-4 rounded-lg hover:bg-purple-200 transition flex items-center justify-center gap-2">
                                <Users/> Manage Teachers ({localBus.teachers.length})
                            </button>
                        </div>
                    </Section>
                </div>
                <div className="space-y-6">
                    <Section title="Add Expense">
                        <form onSubmit={handleAddExpense} className="space-y-4 p-4 bg-slate-50 dark:bg-gray-700/50 rounded-lg border border-slate-200 dark:border-gray-600">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Input name="expenseName" label="Expense Name" type="text" placeholder="e.g., Fuel" />
                                <Input name="expenseCost" label="Cost (₹)" type="number" placeholder="e.g., 5000" />
                                <Input name="expenseDate" label="Date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                            </div>
                            <button type="submit" className="w-full bg-green-500 text-white font-bold py-2 px-4 rounded-md hover:bg-green-600 transition flex items-center justify-center gap-2">
                                <PlusCircle /> Add Expense
                            </button>
                        </form>
                    </Section>
                    <HistorySection title="Expense History" items={localBus.expenses} renderItem={(item) => (
                        <div className="flex-grow">
                            <span>{item.name} <span className="text-slate-400 text-xs">({item.date})</span></span>
                            <span className="font-semibold text-red-600 float-right">- ₹{item.cost.toFixed(2)}</span>
                        </div>
                    )} />
                    <HistorySection title="Salary History" items={[...localBus.driver.history.map(h => ({...h, person: 'Driver', type: 'driver'})), ...localBus.attender.history.map(h => ({...h, person: 'Attender', type: 'attender'}))]} onDeleteItem={(item) => handleDeleteSalaryPayment(item.id, item.type)} renderItem={(item) => (
                        <div className="flex-grow">
                            <span>{item.person} <span className="text-slate-400 text-xs">({item.date})</span></span>
                            <span className="font-semibold text-green-700 float-right">+ ₹{item.amount.toFixed(2)}</span>
                        </div>
                    )} />
                </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-gray-700 flex justify-between items-center">
                <button onClick={() => onDelete(bus.id)} className="bg-red-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-700 transition flex items-center gap-2">
                    <Trash /> Delete Bus
                </button>
                <button onClick={handleSaveChanges} className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition">
                    Save Changes & Close
                </button>
            </div>
            {passengerModal.isOpen && (
                <ManagePassengerModal
                    type={passengerModal.type}
                    onClose={() => setPassengerModal({ isOpen: false, type: 'students' })}
                    onAddPassenger={handleAddPassengers}
                    onDeletePassenger={handleDeletePassenger}
                    allStudents={allStudents.filter(s => !localBus.students.some(bs => bs.id === s.id))}
                    allTeachers={allTeachers.filter(t => !localBus.teachers.some(bt => bt.id === t.id))}
                    busPassengers={localBus[passengerModal.type]}
                />
            )}
        </div>
    );
}

function Section({ title, children }) {
    return (
        <div className="bg-white/50 dark:bg-gray-900/20 p-4 rounded-xl border border-slate-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-700 dark:text-gray-200 mb-4">{title}</h3>
            <div className="space-y-4">{children}</div>
        </div>
    );
}

function StaffMember({ type, person, handleInputChange, handlePayment }) {
    return (
        <div className="p-4 border border-slate-200 dark:border-gray-600 rounded-lg bg-slate-50 dark:bg-gray-700/50 space-y-3">
            <h4 className="font-semibold capitalize text-slate-600 dark:text-gray-300">{type}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label={`${type.charAt(0).toUpperCase() + type.slice(1)} Name`} type="text" value={person.name} onChange={(e) => handleInputChange(e, 'name')} icon={<User className="w-5 h-5 text-slate-400"/>} />
                <Input label="Salary (₹)" type="number" value={person.salary || ''} onChange={(e) => handleInputChange(e, 'salary')} placeholder="e.g., 20000" />
            </div>
            <div className="flex gap-4 pt-2">
                <button onClick={() => handlePayment(type)} className="w-full bg-teal-500 text-white font-semibold py-2 px-4 rounded-md hover:bg-teal-600 transition">Pay Full Amount</button>
            </div>
        </div>
    );
}

function Input({ label, icon, ...props }) {
    return (
        <div className="w-full">
            {label && <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">{label}</label>}
            <div className="relative">
                {icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">{icon}</div>}
                <input {...props} className={`w-full p-2 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${icon ? 'pl-10' : ''}`} />
            </div>
        </div>
    );
}

function HistorySection({ title, items, renderItem, onDeleteItem }) {
    return (
        <div className="bg-white/50 dark:bg-gray-900/20 p-4 rounded-xl border border-slate-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-700 dark:text-gray-200 mb-4">{title}</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto p-2 bg-slate-50 dark:bg-gray-700/50 rounded-lg border border-slate-200 dark:border-gray-600">
                {items.length > 0 ? (
                    [...items].sort((a,b) => new Date(b.date) - new Date(a.date)).map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm p-2 bg-white dark:bg-gray-800 rounded-md shadow-sm">
                            {renderItem(item)}
                            {onDeleteItem && (
                                <button onClick={() => onDeleteItem(item)} className="ml-2 text-red-400 hover:text-red-600 flex-shrink-0">
                                    <Trash className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    ))
                ) : (
                    <p className="text-slate-400 dark:text-gray-500 text-center py-4">No history yet.</p>
                )}
            </div>
        </div>
    );
}

function ManagePassengerModal({ type, onClose, onAddPassenger, onDeletePassenger, allStudents, allTeachers, busPassengers }) {
    const isStudent = type === 'students';
    const [selectedClass, setSelectedClass] = useState('all');
    const [selectedSection, setSelectedSection] = useState('all');
    const [selectedPassengerIds, setSelectedPassengerIds] = useState(new Set());

    const availableClasses = [...new Set(allStudents.map(s => s.class))].sort();
    const availableSections = [...new Set(allStudents.filter(s => selectedClass === 'all' || s.class === selectedClass).map(s => s.section))].sort();

    const filteredPassengers = useMemo(() => {
        if (isStudent) {
            return allStudents.filter(s =>
                (selectedClass === 'all' || s.class === selectedClass) &&
                (selectedSection === 'all' || s.section === selectedSection)
            );
        }
        return allTeachers;
    }, [isStudent, allStudents, allTeachers, selectedClass, selectedSection]);

    const handleToggleSelect = (id) => {
        setSelectedPassengerIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleAddSelected = () => {
        const passengersToAdd = filteredPassengers.filter(p => selectedPassengerIds.has(p.id));
        onAddPassenger(passengersToAdd);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fade-in-fast">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-2xl mx-4 border border-slate-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-4 border-b border-slate-200 dark:border-gray-700 pb-3">
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Manage {isStudent ? 'Students' : 'Teachers'}</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-red-600"><XCircle className="w-8 h-8"/></button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-semibold mb-3 text-lg text-gray-700 dark:text-gray-200">Add New from Uploaded Data</h4>
                        {isStudent && (
                            <div className="flex gap-4 mb-4">
                                <select value={selectedClass} onChange={e => { setSelectedClass(e.target.value); setSelectedSection('all'); }} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                    <option value="all">All Classes</option>
                                    {availableClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
                                </select>
                                <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                                    <option value="all">All Sections</option>
                                    {availableSections.map(s => <option key={s} value={s}>Section {s}</option>)}
                                </select>
                            </div>
                        )}
                        <div className="space-y-2 max-h-80 overflow-y-auto p-2 bg-slate-50 dark:bg-gray-700/50 rounded-lg border border-slate-200 dark:border-gray-600">
                            {filteredPassengers.length > 0 ? filteredPassengers.map(p => (
                                <div key={p.id} className={`flex items-center justify-between p-3 rounded-md shadow-sm cursor-pointer transition ${selectedPassengerIds.has(p.id) ? 'bg-blue-100 dark:bg-blue-700' : 'bg-white dark:bg-gray-800'}`} onClick={() => handleToggleSelect(p.id)}>
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-gray-100">{p.name}</p>
                                        {isStudent && <p className="text-xs text-slate-500 dark:text-gray-400">Class: {p.class}-{p.section} | Roll: {p.rollNo}</p>}
                                    </div>
                                    {selectedPassengerIds.has(p.id) && <PlusCircle className="w-5 h-5 text-blue-600"/>}
                                </div>
                            )) : <p className="text-center text-slate-400 dark:text-gray-500 py-4">No {type} found.</p>}
                        </div>
                        <button onClick={handleAddSelected} disabled={selectedPassengerIds.size === 0} className="w-full mt-4 bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 transition disabled:opacity-50">
                            Add {selectedPassengerIds.size} {selectedPassengerIds.size > 1 ? 'Passengers' : 'Passenger'}
                        </button>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-3 text-lg text-gray-700 dark:text-gray-200">Current Passengers ({busPassengers.length})</h4>
                        <div className="space-y-2 max-h-80 overflow-y-auto p-2 bg-slate-50 dark:bg-gray-700/50 rounded-lg border border-slate-200 dark:border-gray-600">
                            {busPassengers.length > 0 ? busPassengers.map(p => (
                                <div key={p.id} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-md shadow-sm">
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-gray-100">{p.name}</p>
                                        {isStudent && <p className="text-xs text-slate-500 dark:text-gray-400">Class: {p.class}-{p.section} | Roll: {p.rollNo}</p>}
                                    </div>
                                    <button onClick={() => onDeletePassenger(p.id)} className="text-red-400 hover:text-red-600">
                                        <Trash className="w-5 h-5"/>
                                    </button>
                                </div>
                            )) : <p className="text-center text-slate-400 dark:text-gray-500 py-4">No {type} added yet.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ConfirmationModal({ modal, setModal }) {
    if (!modal.isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fade-in-fast">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-sm w-full mx-4 border border-slate-200 dark:border-gray-700">
                <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">{modal.title}</h3>
                <p className="text-slate-600 dark:text-gray-300 mb-6">{modal.message}</p>
                <div className="flex justify-end gap-4">
                    <button onClick={() => setModal({ isOpen: false })} className="px-6 py-2 rounded-md text-slate-700 bg-slate-200 hover:bg-slate-300 transition">
                        Cancel
                    </button>
                    <button onClick={modal.onConfirm} className="px-6 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-700 transition">
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}

// --- Main Transport Component ---

const Transport = ({ onTotalExpensesChange = () => {}, uploadedStudents = [], uploadedTeachers = [] }) => {
    const [buses, setBuses] = useState([]);
    const [busCountInput, setBusCountInput] = useState('');
    const [selectedBus, setSelectedBus] = useState(null);
    const [modal, setModal] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {} });
    const [selectedYear, setSelectedYear] = useState('all');
    const [selectedMonth, setSelectedMonth] = useState('all');
    const [isLoading, setIsLoading] = useState(true);

    // Initial data load and combining with uploaded data
    useEffect(() => {
        setIsLoading(true);
        setTimeout(() => {
            const combinedStudents = [...mockBusesData.flatMap(b => b.students), ...uploadedStudents];
            const combinedTeachers = [...mockBusesData.flatMap(b => b.teachers), ...uploadedTeachers];
            
            // Create a temporary mock bus data to manage the combined list
            const initialBuses = mockBusesData.map(bus => {
                return {
                    ...bus,
                    // Keep existing students/teachers in the bus
                    students: bus.students.map(s => combinedStudents.find(cs => cs.id === s.id)).filter(Boolean),
                    teachers: bus.teachers.map(t => combinedTeachers.find(ct => ct.id === t.id)).filter(Boolean),
                };
            });
            
            setBuses(initialBuses);
            setIsLoading(false);
        }, 500);
    }, [uploadedStudents, uploadedTeachers]); // Re-run effect when new data is uploaded

    const handleGenerateBuses = useCallback(() => {
        const count = parseInt(busCountInput, 10);
        if (isNaN(count) || count <= 0) {
            setModal({ isOpen: true, title: "Invalid Input", message: "Please enter a valid number of buses.", onConfirm: () => setModal({isOpen: false})});
            return;
        }
        const lastBusNumber = buses.length > 0 ? Math.max(...buses.map(b => parseInt(b.busNo.split('-')[1], 10))) : 0;
        const newBuses = Array.from({ length: count }, (_, i) => ({
            id: Date.now() + i,
            busNo: `BUS-${String(lastBusNumber + i + 1).padStart(3, '0')}`,
            students: [],
            teachers: [],
            route: '',
            routeFee: '',
            driver: { name: '', salary: '', history: [] },
            attender: { name: '', salary: '', history: [] },
            expenses: [],
        }));
        setBuses(prevBuses => [...prevBuses, ...newBuses]);
        setBusCountInput('');
    }, [busCountInput, buses, setModal]);

    const updateBusData = useCallback((busId, updatedData) => {
        setBuses(prevBuses => prevBuses.map(bus => (bus.id === busId ? updatedData : bus)));
    }, []);

    const handleDeleteBus = useCallback((busId) => {
        const busToDelete = buses.find(b => b.id === busId);
        setModal({
            isOpen: true,
            title: "Confirm Deletion",
            message: `Are you sure you want to delete bus ${busToDelete?.busNo}?`,
            onConfirm: () => {
                setBuses(prevBuses => prevBuses.filter(bus => bus.id !== busId));
                setSelectedBus(null);
                setModal({ isOpen: false });
            }
        });
    }, [buses, setModal]);
    
    const allStudents = useMemo(() => {
      const existingStudents = mockBusesData.flatMap(bus => bus.students);
      const uniqueStudents = [...new Map([...existingStudents, ...uploadedStudents].map(item => [item.id || `${item.name}-${item.class}-${item.section}-${item.rollNo}`, item])).values()];
      return uniqueStudents;
    }, [uploadedStudents]);

    const allTeachers = useMemo(() => {
      const existingTeachers = mockBusesData.flatMap(bus => bus.teachers);
      const uniqueTeachers = [...new Map([...existingTeachers, ...uploadedTeachers].map(item => [item.id || item.name, item])).values()];
      return uniqueTeachers;
    }, [uploadedTeachers]);

    const { totalStudents, totalTeachers, totalFeesCollected } = useMemo(() => {
        return buses.reduce((acc, bus) => {
            acc.totalStudents += bus.students.length;
            acc.totalTeachers += bus.teachers.length;
            acc.totalFeesCollected += (parseFloat(bus.routeFee) || 0) * bus.students.length;
            return acc;
        }, { totalStudents: 0, totalTeachers: 0, totalFeesCollected: 0 });
    }, [buses]);

    const { availableYears, availableMonths } = useMemo(() => {
        const allItems = buses.flatMap(b => [ ...b.expenses, ...b.driver.history, ...b.attender.history ]);
        const years = new Set(allItems.map(item => new Date(item.date).getFullYear()));
        const months = new Set();
        allItems.forEach(item => {
            const date = new Date(item.date);
            if (date.getFullYear() === parseInt(selectedYear, 10)) {
                months.add(date.toLocaleString('default', { month: 'long' }));
            }
        });
        return { availableYears: Array.from(years).sort((a, b) => b - a), availableMonths: Array.from(months) };
    }, [buses, selectedYear]);

    const filteredBuses = useMemo(() => {
        if (selectedYear === 'all') return buses;
        return buses.map(bus => {
            const filterPredicate = (item) => {
                const itemDate = new Date(item.date);
                const itemYear = itemDate.getFullYear();
                const itemMonth = itemDate.toLocaleString('default', { month: 'long' });
                const yearMatch = itemYear === parseInt(selectedYear, 10);
                if (selectedMonth === 'all') {
                    return yearMatch;
                }
                return yearMatch && itemMonth === selectedMonth;
            };
            return {
                ...bus,
                expenses: bus.expenses.filter(filterPredicate),
                driver: { ...bus.driver, history: bus.driver.history.filter(filterPredicate) },
                attender: { ...bus.attender, history: bus.attender.history.filter(filterPredicate) },
            };
        });
    }, [buses, selectedYear, selectedMonth]);
    
    const totalExpenses = useMemo(() => {
        return filteredBuses.reduce((total, bus) => {
            const busExpenses = bus.expenses.reduce((sum, ex) => sum + (Number(ex.cost) || 0), 0);
            const driverSalaries = bus.driver.history.reduce((sum, h) => sum + (Number(h.amount) || 0), 0);
            const attenderSalaries = bus.attender.history.reduce((sum, h) => sum + (Number(h.amount) || 0), 0);
            return total + busExpenses + driverSalaries + attenderSalaries;
        }, 0);
    }, [filteredBuses]);

    const expenseChartData = useMemo(() => {
        const expenseData = filteredBuses.flatMap(bus => bus.expenses.map(ex => ({ name: ex.name, value: Number(ex.cost) || 0 })));
        const salaryData = filteredBuses.flatMap(bus => [
            ...bus.driver.history.map(h => ({ name: `Driver Salary`, value: Number(h.amount) || 0 })),
            ...bus.attender.history.map(h => ({ name: `Attender Salary`, value: Number(h.amount) || 0 }))
        ]);
        const combined = [...expenseData, ...salaryData];
        const aggregated = combined.reduce((acc, item) => {
            acc[item.name] = (acc[item.name] || 0) + item.value;
            return acc;
        }, {});
        return Object.entries(aggregated).map(([name, value]) => ({ name, value })).filter(item => item.value > 0);
    }, [filteredBuses]);
    
    useEffect(() => {
        onTotalExpensesChange(totalExpenses);
    }, [totalExpenses, onTotalExpensesChange]);

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    
    if (isLoading) {
        return <div className="text-center p-10">Loading Transport Data...</div>;
    }

    return (
        <div className="font-sans text-gray-800 dark:text-gray-200">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Transport Dashboard</h1>
            {selectedBus ? (
                <BusDetailView {...{ bus: selectedBus, onClose: () => setSelectedBus(null), updateBusData, onDelete: handleDeleteBus, setModal, allStudents, allTeachers }} />
            ) : (
                <div className="animate-fade-in space-y-8">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border border-slate-200 dark:border-gray-700">
                        <h2 className="text-xl font-semibold mb-4 text-slate-700 dark:text-gray-200">Fleet Setup</h2>
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                            <input type="number" value={busCountInput} onChange={(e) => setBusCountInput(e.target.value)} placeholder="Number of new buses to add" className="flex-grow p-3 border dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
                            <button onClick={handleGenerateBuses} className="w-full sm:w-auto bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2">
                                <PlusCircle /> Add Buses
                            </button>
                        </div>
                    </div>
                    <TransportDashboardHeader stats={{ totalBuses: buses.length, totalStudents, totalTeachers, totalFeesCollected }} />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {buses.map(bus => (<BusCard key={bus.id} bus={bus} onSelect={() => setSelectedBus(bus)} />))}
                    </div>
                    {buses.length > 0 ? (
                        <OverallStats {...{ totalExpenses, chartData: expenseChartData, colors: COLORS, selectedYear, setSelectedYear, selectedMonth, setSelectedMonth, availableYears, availableMonths }} />
                    ) : (
                        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl shadow-md">
                            <Bus className="w-24 h-24 mx-auto text-gray-300 dark:text-gray-500"/>
                            <p className="mt-4 text-2xl font-semibold text-gray-500 dark:text-gray-400">Your Fleet is Empty</p>
                            <p className="text-gray-400 dark:text-gray-500">Use the setup section above to add your first buses.</p>
                        </div>
                    )}
                </div>
            )}
            <ConfirmationModal modal={modal} setModal={setModal} />
        </div>
    );
};

export default Transport;