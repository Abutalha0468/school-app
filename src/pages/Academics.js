import React, { useState, useEffect } from 'react';
import { Users, BookOpen, Trash2, PlusCircle, X, Edit2 } from 'lucide-react';

// --- MOCK DATA (Included here to avoid import issues) ---
// This mock data is now only used for finance, as academic data is passed via props
const mockData = {
  finance: {
    classFees: {
      '10': {
        course: 'Science Stream',
        total: 75000,
        installments: [30000, 25000, 20000],
      },
      '12': {
        course: 'Commerce Stream',
        total: 80000,
        installments: [35000, 25000, 20000],
      },
    },
  },
};

// --- REUSABLE COMPONENTS (Card, Modal) ---

const Card = ({ title, value, icon, color, onClick }) => (
  <div 
    className={`${color} text-white p-6 rounded-xl shadow-lg flex items-center justify-between ${onClick ? 'cursor-pointer hover:opacity-90' : ''}`}
    onClick={onClick}
  >
    <div>
      <p className="text-lg font-medium">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
    <div className="bg-white/30 p-3 rounded-full">{icon}</div>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-lg relative" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center border-b dark:border-gray-600 pb-3 mb-4">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white capitalize">{title}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};


// --- MAIN ACADEMICS COMPONENT ---
// Receives academic and finance data as props
const Academics = ({ academicData, financeData, setFinanceData, setAcademicData }) => {
    const [classTeacherAssignments, setClassTeacherAssignments] = useState(() => {
        const savedAssignments = localStorage.getItem('classTeacherAssignments');
        return savedAssignments ? JSON.parse(savedAssignments) : {};
    });
    const [modal, setModal] = useState({ isOpen: false, type: '', data: null });
    const [tempAssignment, setTempAssignment] = useState({});

    useEffect(() => {
        localStorage.setItem('classTeacherAssignments', JSON.stringify(classTeacherAssignments));
    }, [classTeacherAssignments]);

    const { classes, sections, subjects, teachers } = academicData;

    const teachersBySubject = teachers.reduce((acc, teacher) => {
        acc[teacher.subject] = (acc[teacher.subject] || []).concat(teacher);
        return acc;
    }, {});

    const handleAddClassWithSections = (newClassName, sectionsToAdd) => {
        if (!newClassName.trim()) return;
        const newClass = { id: Date.now().toString(), name: newClassName.trim() };

        setAcademicData(prev => {
            const newSections = sectionsToAdd.map(secName => ({
                id: `${newClass.id}-${secName}`,
                name: `${newClassName.trim()} - ${secName}`,
                classId: newClass.id,
            }));
            return {
                ...prev,
                classes: [...prev.classes, newClass],
                sections: [...prev.sections, ...newSections],
            };
        });
        setModal({ isOpen: false });
    };

    const handleAddItem = (type, newItemName) => {
        if (!newItemName.trim()) return;
        const newItem = { id: Date.now().toString(), name: newItemName.trim() };
        setAcademicData(prev => ({ ...prev, [type]: [...prev[type], newItem] }));
    };

    const handleDeleteItem = (type, itemId) => {
        setAcademicData(prev => ({ ...prev, [type]: prev[type].filter(item => item.id !== itemId) }));
    };

    const handleAssignClassTeacher = (classId, teacherId) => {
        const teacher = teachers.find(t => t.id === teacherId);
        if (teacher) {
            setTempAssignment(prev => ({ ...prev, [classId]: teacher.name }));
        }
    };
    
    const saveClassTeacherAssignment = (classId) => {
        const teacherName = tempAssignment[classId];
        if (teacherName) {
            setClassTeacherAssignments(prev => ({ ...prev, [classId]: teacherName }));
            setTempAssignment(prev => {
                const newTemp = { ...prev };
                delete newTemp[classId];
                return newTemp;
            });
        }
    };

    const handleAddFee = (feeData) => {
        const { className, course, total, installments } = feeData;
        if (!className || !course || !total || !installments) return;
        setFinanceData(prev => ({ ...prev, classFees: { ...prev.classFees, [className]: { course, total, installments } } }));
        setModal({ isOpen: false });
    };

    const handleEditFee = (originalClassName, newFeeData) => {
        const { className, course, total, installments } = newFeeData;
        if (!className || !course || !total || !installments) return;
        
        setFinanceData(prev => {
            const newFees = { ...prev.classFees };
            
            // If the class name has changed, delete the old entry
            if (originalClassName !== className) {
                delete newFees[originalClassName];
            }
            
            // Add or update the new entry
            newFees[className] = { course, total, installments };
            
            return { ...prev, classFees: newFees };
        });
        setModal({ isOpen: false });
    };

    const handleDeleteFee = (className) => {
        setFinanceData(prev => {
            const newFees = { ...prev.classFees };
            delete newFees[className];
            return { ...prev, classFees: newFees };
        });
    };

    const renderModalContent = () => {
        const { type, data } = modal;
        switch (type) {
            case 'classes':
                return (
                    <AddClassModal
                        classes={classes}
                        teachers={teachers}
                        classTeacherAssignments={classTeacherAssignments}
                        tempAssignment={tempAssignment}
                        handleAssignClassTeacher={handleAssignClassTeacher}
                        saveClassTeacherAssignment={saveClassTeacherAssignment}
                        onAddClass={handleAddClassWithSections}
                        onDeleteClass={(id) => handleDeleteItem('classes', id)}
                    />
                );
            case 'sections':
                return <ListManager title="Sections" items={sections} onDelete={(id) => handleDeleteItem('sections', id)} onAdd={(name) => handleAddItem('sections', name)} />;
            case 'subjects':
                return <ListManager title="Subjects" items={subjects} onDelete={(id) => handleDeleteItem('subjects', id)} onAdd={(name) => handleAddItem('subjects', name)} />;
            case 'teachersBySubject':
                const subjectTeachers = teachers.filter(t => t.subject === data.subject);
                return (
                    <div>
                        <h3 className="text-lg font-semibold mb-3">Teachers for {data.subject}</h3>
                        <ul className="space-y-2">
                            {subjectTeachers.length > 0 ? subjectTeachers.map(teacher => (
                                <li key={teacher.id} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-md">{teacher.name}</li>
                            )) : <li>No teachers found for this subject.</li>}
                        </ul>
                    </div>
                );
            case 'addFee':
                return <AddFeeForm onSubmit={handleAddFee} />;
            case 'editFee':
                return <EditFeeForm initialData={data} onSubmit={handleEditFee} />;
            default:
                return null;
        }
    };

    return (
        <div className="p-8 bg-gray-100 dark:bg-gray-900 min-h-screen font-sans">
            <div className="space-y-8 max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Academic Management</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card title="Total Classes" value={classes.length} icon={<BookOpen className="text-white"/>} color="bg-blue-500" onClick={() => setModal({ isOpen: true, type: 'classes' })} />
                    <Card title="Total Sections" value={sections.length} icon={<BookOpen className="text-white"/>} color="bg-yellow-500" onClick={() => setModal({ isOpen: true, type: 'sections' })} />
                    <Card title="Total Subjects" value={subjects.length} icon={<BookOpen className="text-white"/>} color="bg-purple-500" onClick={() => setModal({ isOpen: true, type: 'subjects' })} />
                    <Card title="Total Teachers" value={teachers.length} icon={<Users className="text-white"/>} color="bg-green-500" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">Teachers by Subject</h2>
                        <ul className="space-y-3">
                            {Object.entries(teachersBySubject).map(([subject, teacherList]) => (
                                <li key={subject} onClick={() => setModal({ isOpen: true, type: 'teachersBySubject', data: { subject } })} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                                    <span className="font-medium text-gray-800 dark:text-gray-200">{subject}</span>
                                    <span className="font-bold text-blue-500">{teacherList.length} Teacher{teacherList.length > 1 ? 's' : ''}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Class Fee Structure</h2>
                            <button onClick={() => setModal({ isOpen: true, type: 'addFee' })} className="flex items-center gap-2 px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600">
                               <PlusCircle size={16} /> Add Fee
                            </button>
                        </div>
                        <ul className="space-y-4">
                            {Object.entries(financeData.classFees).map(([className, details]) => (
                                <li key={className} className="p-4 border dark:border-gray-600 rounded-lg">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-lg text-gray-800 dark:text-gray-100">Class {className} - {details.course}</p>
                                            <p className="text-gray-600 dark:text-gray-300">Total Fees: <span className="font-semibold">₹{details.total.toLocaleString()}</span></p>
                                            <p className="text-gray-600 dark:text-gray-300">Installments: {details.installments.map(i => `₹${i.toLocaleString()}`).join(', ')}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => setModal({ isOpen: true, type: 'editFee', data: { className, ...details } })} className="text-blue-500 hover:text-blue-700">
                                                <Edit2 size={18} />
                                            </button>
                                            <button onClick={() => handleDeleteFee(className)} className="text-red-500 hover:text-red-700">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <Modal isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, type: '', data: null })} title={`Manage ${modal.type}`}>
                    {renderModalContent()}
                </Modal>
            </div>
        </div>
    );
};


// --- HELPER COMPONENTS for MODAL CONTENT ---

const ListManager = ({ title, items, onDelete, onAdd, renderItem }) => {
    const [newItemName, setNewItemName] = useState('');
    const handleAdd = (e) => {
        e.preventDefault();
        onAdd(newItemName);
        setNewItemName('');
    };
    return (
        <div className="space-y-4">
            <ul className="space-y-3 max-h-72 overflow-y-auto pr-2">
                {items.length > 0 ? items.map(item => (
                    <li key={item.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-800 dark:text-gray-100">
                        {renderItem ? renderItem(item) : <span>{item.name}</span>}
                        <button onClick={() => onDelete(item.id)} className="text-red-500 hover:text-red-700 ml-4 flex-shrink-0">
                            <Trash2 size={18} />
                        </button>
                    </li>
                )) : <li>No {title.toLowerCase()} found. Add one below.</li>}
            </ul>
            <form onSubmit={handleAdd} className="flex gap-2 pt-4 border-t dark:border-gray-600">
                <input type="text" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder={`Add new ${title.slice(0, -1)} name...`} className="flex-grow p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
                <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Add</button>
            </form>
        </div>
    );
};

const AddClassModal = ({ classes, teachers, classTeacherAssignments, tempAssignment, handleAssignClassTeacher, saveClassTeacherAssignment, onAddClass, onDeleteClass }) => {
    const [newClassName, setNewClassName] = useState('');
    const [newSections, setNewSections] = useState('');

    const handleAddClass = (e) => {
        e.preventDefault();
        const sectionsArray = newSections.split(',').map(s => s.trim()).filter(s => s);
        onAddClass(newClassName, sectionsArray);
        setNewClassName('');
        setNewSections('');
    };
    
    // Get the IDs of teachers who have already been assigned to a class
    const assignedTeacherIds = new Set(Object.values(classTeacherAssignments).map(name => teachers.find(t => t.name === name)?.id));

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <h3 className="font-semibold text-gray-700 dark:text-gray-200">Existing Classes</h3>
                <ul className="space-y-3 max-h-72 overflow-y-auto pr-2">
                    {classes.length > 0 ? classes.map(item => (
                        <li key={item.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-800 dark:text-gray-100">
                            <div className="flex-grow">
                                <span className="font-semibold">Class {item.name}</span>
                                <div className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                                    Class Teacher: <span className='font-semibold text-indigo-500'>{classTeacherAssignments[item.id] || tempAssignment[item.id] || 'Not Assigned'}</span>
                                </div>
                                <div className='flex items-center gap-2 mt-2'>
                                    <select 
                                        onChange={(e) => handleAssignClassTeacher(item.id, e.target.value)}
                                        className="text-sm p-1 border rounded-md dark:bg-gray-600 dark:border-gray-500 w-full"
                                        defaultValue=""
                                    >
                                        <option value="" disabled>Assign a Teacher</option>
                                        {teachers.filter(t => !assignedTeacherIds.has(t.id) || t.name === classTeacherAssignments[item.id]).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                    <button 
                                        onClick={() => saveClassTeacherAssignment(item.id)}
                                        className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 text-sm"
                                        disabled={!tempAssignment[item.id]}
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                            <button onClick={() => onDeleteClass(item.id)} className="text-red-500 hover:text-red-700 ml-4 flex-shrink-0">
                                <Trash2 size={18} />
                            </button>
                        </li>
                    )) : <li>No classes found. Add one below.</li>}
                </ul>
            </div>
            
            <div className="pt-4 border-t dark:border-gray-600">
                <h3 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">Add New Class</h3>
                <form onSubmit={handleAddClass} className="space-y-3">
                    <input type="text" value={newClassName} onChange={(e) => setNewClassName(e.target.value)} placeholder="Class Name (e.g., 11)" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
                    <input type="text" value={newSections} onChange={(e) => setNewSections(e.target.value)} placeholder="Sections (comma-separated, e.g., A, B)" className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
                    <button type="submit" className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Add Class</button>
                </form>
            </div>
        </div>
    );
};

const AddFeeForm = ({ onSubmit }) => {
    const [formData, setFormData] = useState({ className: '', course: '', total: '', installments: '' });
    const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ ...formData, total: Number(formData.total), installments: formData.installments.split(',').map(s => Number(s.trim())) });
    };
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input name="className" value={formData.className} onChange={handleChange} placeholder="Class Name (e.g., 11)" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <input name="course" value={formData.course} onChange={handleChange} placeholder="Course (e.g., Science)" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <input name="total" type="number" value={formData.total} onChange={handleChange} placeholder="Total Fees (e.g., 50000)" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <input name="installments" value={formData.installments} onChange={handleChange} placeholder="Installments (comma-separated, e.g., 25000, 25000)" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <button type="submit" className="w-full px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600">Add Fee Structure</button>
        </form>
    );
};

const EditFeeForm = ({ initialData, onSubmit }) => {
    const [formData, setFormData] = useState({
        className: initialData.className,
        course: initialData.course,
        total: initialData.total,
        installments: initialData.installments.join(', ')
    });
    
    const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(initialData.className, {
            ...formData,
            total: Number(formData.total),
            installments: formData.installments.split(',').map(s => Number(s.trim()))
        });
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input name="className" value={formData.className} onChange={handleChange} placeholder="Class Name" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <input name="course" value={formData.course} onChange={handleChange} placeholder="Course" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <input name="total" type="number" value={formData.total} onChange={handleChange} placeholder="Total Fees" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <input name="installments" value={formData.installments} onChange={handleChange} placeholder="Installments (comma-separated)" required className="w-full p-2 border rounded-md dark:bg-gray-600 dark:border-gray-500" />
            <button type="submit" className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Update Fee Structure</button>
        </form>
    );
};

// --- EXPORT THE FINAL APP ---
export default Academics;