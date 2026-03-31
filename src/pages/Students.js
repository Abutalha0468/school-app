import React, { useState } from 'react';
import { Users, School, Eye, Edit, Trash2 } from 'lucide-react';

// --- Color Palette for Class Cards ---
const classColors = [
    'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500', 'bg-indigo-500',
    'bg-pink-500', 'bg-purple-500', 'bg-teal-500', 'bg-orange-500', 'bg-cyan-500'
];


// --- Components ---

// Reusable Modal Component
const Modal = ({ children, onClose }) => (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50" onClick={onClose}>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg w-full max-w-md" onClick={e => e.stopPropagation()}>
            {children}
            <button onClick={onClose} className="mt-4 w-full bg-gray-500 text-white p-2 rounded-lg hover:bg-gray-600">Close</button>
        </div>
    </div>
);1

// Card component for displaying stats (Now accepts a dynamic color)
const Card = ({ title, value, icon, color }) => (
    <div className={`${color} text-white p-4 rounded-xl shadow-lg flex flex-col items-center justify-center text-center`}>
        <div className="p-3 bg-white/20 rounded-full mb-2">
            {icon}
        </div>
        <h3 className="font-semibold text-md">{title}</h3>
        <p className="text-2xl font-bold">{value}</p>
    </div>
);

// Main Students component
const Students = ({ uploadedStudents, setUploadedStudents }) => {
    // We now use the uploadedStudents prop instead of local state
    const [selectedClass, setSelectedClass] = useState('All');
    
    // State for managing modals
    const [viewStudent, setViewStudent] = useState(null); // Student to view
    const [editStudent, setEditStudent] = useState(null); // Student to edit
    const [deleteStudent, setDeleteStudent] = useState(null); // Student to delete

    // Calculate student counts dynamically from the prop
    const studentCounts = uploadedStudents.reduce((acc, student) => {
        acc[student.class] = (acc[student.class] || 0) + 1;
        return acc;
    }, {});

    // Filter students based on the selected class
    const filteredStudents = selectedClass === 'All'
        ? uploadedStudents
        : uploadedStudents.filter(s => s.class === selectedClass);

    // Generate a list of classes to display cards for based on available data
    const classesToShow = Object.keys(studentCounts).sort((a, b) => parseInt(a) - parseInt(b));

    // Handlers for CRUD operations
    const handleView = (student) => setViewStudent(student);
    const handleEdit = (student) => setEditStudent(student); // Placeholder
    const handleDelete = (student) => setDeleteStudent(student); // Placeholder

    const closeModals = () => {
        setViewStudent(null);
        setEditStudent(null);
        setDeleteStudent(null);
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Student Overview</h1>

            {/* --- Student Count Cards (Now colorful!) --- */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {classesToShow.map((classNum, index) => (
                    <Card
                        key={classNum}
                        title={`Class ${classNum}`}
                        value={studentCounts[classNum] || 0}
                        icon={<School className="text-white" />}
                        color={classColors[index % classColors.length]} // Cycle through colors
                    />
                ))}
            </div>

            <div>
                <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">Student Details</h2>

                {/* --- Class Filter Dropdown --- */}
                <div className="flex items-center space-x-4 mb-4">
                    <label className="ml-4 mr-2 dark:text-gray-300">Filter by Class:</label>
                    <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="p-2 rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white">
                        <option value="All">All Classes</option>
                        {classesToShow.map(c => <option key={c} value={c}>Class {c}</option>)}
                    </select>
                </div>

                {/* --- Student Details Table with Actions --- */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg overflow-x-auto">
                    <table className="w-full text-left text-gray-800 dark:text-gray-300">
                        <thead>
                            <tr className="border-b dark:border-gray-700">
                                <th className="p-4">Name</th>
                                <th className="p-4">Class</th>
                                <th className="p-4">Section</th>
                                <th className="p-4">Roll No.</th>
                                <th className="p-4 text-center">Actions</th> {/* New Actions Header */}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.length > 0 ? filteredStudents.map(student => (
                                <tr key={student.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="p-4 font-medium">{student.name}</td>
                                    <td className="p-4">{student.class}</td>
                                    <td className="p-4">{student.section}</td>
                                    <td className="p-4">{student.rollNo}</td>
                                    <td className="p-4 flex justify-center items-center space-x-3">
                                        <Eye className="cursor-pointer text-blue-500 hover:text-blue-700" onClick={() => handleView(student)} />
                                        <Edit className="cursor-pointer text-yellow-500 hover:text-yellow-700" onClick={() => handleEdit(student)} />
                                        <Trash2 className="cursor-pointer text-red-500 hover:text-red-700" onClick={() => handleDelete(student)} />
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="text-center p-8 text-gray-500">No students found for this class.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- Modals for Actions --- */}

            {/* View Student Modal */}
            {viewStudent && (
                <Modal onClose={closeModals}>
                    <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Student Details</h2>
                    <div className="space-y-2 dark:text-gray-300">
                        <p><strong>Name:</strong> {viewStudent.name}</p>
                        <p><strong>Class:</strong> {viewStudent.class}</p>
                        <p><strong>Section:</strong> {viewStudent.section}</p>
                        <p><strong>Roll No:</strong> {viewStudent.rollNo}</p>
                    </div>

                    <h3 className="text-xl font-bold mt-6 mb-2 text-gray-800 dark:text-white">Payment History</h3>
                    {viewStudent.payments && viewStudent.payments.length > 0 ? (
                        <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg max-h-40 overflow-y-auto">
                            {viewStudent.payments.map((payment, index) => (
                                <div key={index} className="border-b border-gray-200 dark:border-gray-600 py-2 last:border-b-0">
                                    <p className="text-sm"><strong>Date:</strong> {payment.date}</p>
                                    <p className="text-sm"><strong>Amount:</strong> ₹{payment.total_amount}</p>
                                    <p className="text-sm"><strong>Particulars:</strong> {payment.particulars}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">No payment history found.</p>
                    )}
                </Modal>
            )}

            {/* Edit Student Modal (Placeholder) */}
            {editStudent && (
                <Modal onClose={closeModals}>
                    <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Edit Student</h2>
                    <p className="dark:text-gray-300">Editing form for {editStudent.name} would go here.</p>
                    {/* Add form fields for editing here */}
                </Modal>
            )}

            {/* Delete Student Confirmation Modal (Placeholder) */}
            {deleteStudent && (
                <Modal onClose={closeModals}>
                    <h2 className="text-2xl font-bold mb-4 text-red-500">Confirm Deletion</h2>
                    <p className="dark:text-gray-300">Are you sure you want to delete {deleteStudent.name}?</p>
                    {/* Add a confirmation button here */}
                </Modal>
            )}
        </div>
    );
};

export default Students;