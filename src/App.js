import React, { useState } from 'react';

// Import Icons
import {
    Users, BookOpen, DollarSign, BarChart2, Calendar, ChevronsLeft,
    ChevronsRight, MoreVertical, Bus, Receipt, UserCog, Clock, ClipboardCheck,
    Upload
} from 'lucide-react';

// Import Pages
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StaffManagement from './pages/StaffManagement';
import Academics from './pages/Academics';
import Timetable from './pages/Timetable';
import InvigilationDuty from './pages/InvigilationDuty';
import Finance from './pages/Finance';
import Payments from './pages/Payments';
import Events from './pages/Events';
import Transport from './pages/Transport';
import AdmissionDashboard from './pages/AdmissionDashboard.jsx';
import UploadData from './pages/UploadData';

// Import Data
import { mockData } from './data/mockData';

export default function App() {
    const [activePage, setActivePage] = useState('Dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    // State lifted up to be shared between components
    const [transportExpenses, setTransportExpenses] = useState(0);
    const [events, setEvents] = useState(mockData.events);
    const [financeData, setFinanceData] = useState(mockData.finance);
    const [uploadedStudents, setUploadedStudents] = useState([]);

    // Correctly initialize staffList with mock data or an empty array to prevent undefined errors.
    const [staffList, setStaffList] = useState(mockData.initialStaffData || []);

    // New state for academic data, derived from uploads
    const [academicData, setAcademicData] = useState(mockData.academics);

    const handleStudentUpload = (students) => {
        const studentsWithPayments = students.map(s => ({
            ...s,
            payments: []
        }));
        setUploadedStudents(studentsWithPayments);

        const uniqueClasses = [...new Set(students.map(s => s.class))].map(name => ({ id: `class-${name}`, name }));
        const uniqueSections = [...new Set(students.map(s => s.section))].map(name => ({ id: `section-${name}`, name }));

        setAcademicData(prev => ({
            ...prev,
            classes: uniqueClasses,
            sections: uniqueSections
        }));
    };

    const handleStaffUpload = (staff) => {
        const newStaffWithIds = staff.map(s => ({
            ...s,
            id: s.id || Date.now() + Math.random(),
            surname: s.surname || '',
            role: s.role || 'Teaching',
            salary: s.salary || 0,
            keyRole: s.keyRole || 'None',
            department: s.subject ? '' : 'Administration'
        }));

        setStaffList(prevList => [...prevList, ...newStaffWithIds]);

        const uniqueSubjects = [...new Set(newStaffWithIds.map(s => s.subject))].map(name => ({ id: `subject-${name}`, name }));

        setAcademicData(prev => ({
            ...prev,
            subjects: uniqueSubjects,
            teachers: newStaffWithIds
        }));
    };

    const NavItem = ({ icon, label, page }) => (
        React.createElement('button', {
            onClick: () => setActivePage(page),
            className: `flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors duration-200 ${
                activePage === page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`
        },
            icon,
            isSidebarOpen && React.createElement('span', { className: 'ml-4' }, label)
        )
    );

    const renderPage = () => {
        switch (activePage) {
            case 'Dashboard': return React.createElement(Dashboard, { setActivePage: setActivePage, financeData: financeData });
            case 'Students': return React.createElement(Students, { uploadedStudents, setUploadedStudents });
            // Pass staffList and setStaffList as props to StaffManagement
            case 'Staff': return React.createElement(StaffManagement, { staffList, setStaffList });
            case 'Academics': return React.createElement(Academics, { academicData, financeData, setFinanceData, setAcademicData });
            case 'Timetable': return React.createElement(Timetable, { teachers: staffList });
            case 'Invigilation': return React.createElement(InvigilationDuty, { teachers: staffList.map(s => s.name) });
            case 'Finance': return React.createElement(Finance, { financeData: financeData, transportExpenses: transportExpenses, events: events });
            case 'Fee Payments': return React.createElement(Payments, { setFinanceData: setFinanceData, uploadedStudents, setUploadedStudents });
            case 'Events': return React.createElement(Events, { events: events, setEvents: setEvents });
            case 'Transport': return React.createElement(Transport, { onTotalExpensesChange: setTransportExpenses, uploadedStudents: uploadedStudents, uploadedTeachers: staffList });
            case 'Admissions': return React.createElement(AdmissionDashboard);
            case 'Upload Data': return React.createElement(UploadData, { onStudentUpload: handleStudentUpload, onStaffUpload: handleStaffUpload });
            default: return React.createElement(Dashboard, { setActivePage: setActivePage, financeData: financeData });
        }
    };

    return React.createElement('div', { className: 'flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans' },
        React.createElement('aside', { className: `bg-white dark:bg-gray-800 shadow-xl transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}` },
            React.createElement('div', { className: 'p-4 flex items-center justify-between h-16 border-b dark:border-gray-700' },
                isSidebarOpen && React.createElement('h1', { className: 'text-xl font-bold text-blue-600 dark:text-blue-400' }, 'School Admin'),
                React.createElement('button', { onClick: () => setSidebarOpen(!isSidebarOpen), className: 'p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700' },
                    isSidebarOpen ? React.createElement(ChevronsLeft) : React.createElement(ChevronsRight)
                )
            ),
            React.createElement('nav', { className: 'p-4 space-y-2' },
                React.createElement(NavItem, { icon: React.createElement(BarChart2, { size: 24 }), label: 'Dashboard', page: 'Dashboard' }),
                React.createElement(NavItem, { icon: React.createElement(Users, { size: 24 }), label: 'Students', page: 'Students' }),
                React.createElement(NavItem, { icon: React.createElement(UserCog, { size: 24 }), label: 'Staff', page: 'Staff' }),
                React.createElement(NavItem, { icon: React.createElement(BookOpen, { size: 24 }), label: 'Academics', page: 'Academics' }),
                React.createElement(NavItem, { icon: React.createElement(Clock, { size: 24 }), label: 'Timetable', page: 'Timetable' }),
                React.createElement(NavItem, { icon: React.createElement(ClipboardCheck, { size: 24 }), label: 'Invigilation', page: 'Invigilation' }),
                React.createElement(NavItem, { icon: React.createElement(DollarSign, { size: 24 }), label: 'Finance', page: 'Finance' }),
                React.createElement(NavItem, { icon: React.createElement(Receipt, { size: 24 }), label: 'Fee Payments', page: 'Fee Payments' }),
                React.createElement(NavItem, { icon: React.createElement(Bus, { size: 24 }), label: 'Transport', page: 'Transport' }),
                React.createElement(NavItem, { icon: React.createElement(Calendar, { size: 24 }), label: 'Events', page: 'Events' }),
                React.createElement(NavItem, { icon: React.createElement(Receipt, { size: 24 }), label: 'Admissions', page: 'Admissions' }),
                React.createElement(NavItem, { icon: React.createElement(Upload, { size: 24 }), label: 'Upload Data', page: 'Upload Data' })
            )
        ),
        React.createElement('div', { className: 'flex-1 flex flex-col overflow-hidden' },
            React.createElement('header', { className: 'h-16 bg-white dark:bg-gray-800 shadow-md flex items-center justify-between px-6 border-b dark:border-gray-700' },
                React.createElement('div', null),
                React.createElement('div', { className: 'flex items-center space-x-4' },
                    React.createElement('p', null, 'Welcome, Admin!'),
                    React.createElement('button', { className: 'p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700' }, React.createElement(MoreVertical))
                )
            ),
            React.createElement('main', { className: 'flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8' }, renderPage())
        ),
        React.createElement('style', null, `
            @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
            @keyframes fade-in-fast { from { opacity: 0; } to { opacity: 1; } }
            .animate-fade-in-fast { animation: fade-in-fast 0.2s ease-out forwards; }
            input[type=number]::-webkit-inner-spin-button,
            input[type=number]::-webkit-outer-spin-button {
                -webkit-appearance: none;
                margin: 0;
            }
            input[type=number] {
                -moz-appearance: textfield;
                appearance: textfield;
            }
        `)
    );
}