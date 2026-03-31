import React, { useState, useMemo, useEffect } from 'react';

// --- Helper Icon Components ---
const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
);


function InvigilationDuty({ teachers }) {
    // --- State Management ---
    const [step, setStep] = useState(1); // 1: Details, 2: Allocation, 3: Preview
    const [error, setError] = useState('');

    // Step 1: Exam Details & Teacher List
    const [schoolName, setSchoolName] = useState('Greenwood High International School');
    const [examName, setExamName] = useState('Mid-Term Examinations 2025');
    const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
    const [examTime, setExamTime] = useState('09:00 AM - 12:00 PM');
    const [allClasses, setAllClasses] = useState([
        'Class 9-A', 'Class 9-B', 'Class 9-C',
        'Class 10-A', 'Class 10-B', 'Class 10-C',
        'Class 11-A (Science)', 'Class 11-B (Commerce)',
        'Class 12-A (Science)', 'Class 12-B (Commerce)'
    ]);
    const [newClassName, setNewClassName] = useState('');
    const [selectedClasses, setSelectedClasses] = useState(['Class 10-A', 'Class 10-B']);
    const [teachersPerClass, setTeachersPerClass] = useState(2);
    
    // PDF generation library states
    const [pdfLibsReady, setPdfLibsReady] = useState(false);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    // Step 2: Teacher Allocation
    const [duties, setDuties] = useState([]);
    const [pastAssignments, setPastAssignments] = useState([]);
    const [showHistory, setShowHistory] = useState(false);

    // --- Effects ---
    // Load PDF libraries and past assignments from localStorage on initial render
    useEffect(() => {
        // Load libraries
        const scripts = [
            { name: 'pdfjsLib', src: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.min.js' },
            { name: 'html2canvas', src: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js' },
            { name: 'jsPDF', src: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js' }
        ];
        let loadedCount = 0;

        scripts.forEach(scriptInfo => {
            if (window[scriptInfo.name]) {
                loadedCount++;
                if (loadedCount === scripts.length) setPdfLibsReady(true);
                return;
            }
            const script = document.createElement('script');
            script.src = scriptInfo.src;
            script.onload = () => {
                if (scriptInfo.name === 'pdfjsLib') {
                    window.pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js`;
                }
                loadedCount++;
                if (loadedCount === scripts.length) {
                    setPdfLibsReady(true);
                }
            };
            document.head.appendChild(script);
        });

        // Load past assignments
        try {
            const storedAssignments = localStorage.getItem('pastInvigilationAssignments');
            if (storedAssignments) {
                setPastAssignments(JSON.parse(storedAssignments));
            }
        } catch (e) {
            console.error("Failed to parse past assignments from localStorage", e);
            setPastAssignments([]);
        }

    }, []);

    // --- Logic and Handlers ---

    const assignedTeachers = useMemo(() => duties.flatMap(duty => duty.teachers), [duties]);

    const handleClassToggle = (className) => {
        setSelectedClasses(prev =>
            prev.includes(className)
                ? prev.filter(c => c !== className)
                : [...prev, className]
        );
    };

    const handleAddClass = () => {
        if (newClassName && !allClasses.includes(newClassName.trim())) {
            setAllClasses(prev => [...prev, newClassName.trim()].sort());
            setNewClassName('');
        }
    };
    
    const handleProceedToAllocation = () => {
        if (teachers.length === 0) {
            setError('Please upload a list of teachers first.');
            return;
        }
        if (selectedClasses.length === 0 || !teachersPerClass || teachersPerClass < 1) {
            setError('Please select at least one class and specify a valid number of teachers per class.');
            return;
        }
        if (selectedClasses.length * teachersPerClass > teachers.length) {
            setError(`Cannot proceed. You need ${selectedClasses.length * teachersPerClass} invigilators, but only ${teachers.length} teachers are available.`);
            return;
        }
        setError('');

        const newDuties = selectedClasses.map((className, index) => ({
            id: className,
            className: className,
            room: `Room ${101 + index}`,
            teachers: Array(Number(teachersPerClass)).fill('')
        }));
        setDuties(newDuties);
        setStep(2);
    };

    const handleTeacherChange = (classId, teacherSlotIndex, newTeacher) => {
        setDuties(prevDuties =>
            prevDuties.map(duty => {
                if (duty.id === classId) {
                    const newTeachers = [...duty.teachers];
                    newTeachers[teacherSlotIndex] = newTeacher;
                    return { ...duty, teachers: newTeachers };
                }
                return duty;
            })
        );
    };
    
    const handleGeneratePlan = () => {
        const isAllAssigned = duties.every(duty => duty.teachers.every(t => t !== ''));
        if (!isAllAssigned) {
            setError('Please assign a teacher to every slot before generating the plan.');
            return;
        }
        setError('');

        const flatDutiesForStorage = duties.flatMap(duty =>
            duty.teachers.map(teacher => ({
                teacherName: teacher,
                className: duty.className,
                room: duty.room
            }))
        ).filter(d => d.teacherName);

        try {
            localStorage.setItem('pastInvigilationAssignments', JSON.stringify(flatDutiesForStorage));
            setPastAssignments(flatDutiesForStorage);
        } catch (e) {
            console.error("Failed to save assignments to localStorage", e);
            setError("Could not save assignment history.");
        }
        
        setStep(3);
    };

    const handleBack = (targetStep) => {
        setError('');
        setStep(targetStep);
    };

    const handleDownloadPdf = () => {
        setIsGeneratingPdf(true);
        const input = document.getElementById('spreadsheet-container');
        const { jsPDF } = window.jspdf;

        window.html2canvas(input, {
            scale: 2, // Higher scale for better quality
            useCORS: true,
            logging: false,
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a4'
            });

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            
            // Margins in mm
            const marginX = 10;
            const marginY = 10;
            
            const contentWidth = pageWidth - (marginX * 2);
            const contentHeight = pageHeight - (marginY * 2);

            const canvasAspectRatio = canvas.width / canvas.height;
            const contentAspectRatio = contentWidth / contentHeight;

            let finalImgWidth, finalImgHeight;

            // Fit image to content area while maintaining aspect ratio
            if (canvasAspectRatio > contentAspectRatio) {
                // Canvas is wider than content area
                finalImgWidth = contentWidth;
                finalImgHeight = finalImgWidth / canvasAspectRatio;
            } else {
                // Canvas is taller than or equal to content area
                finalImgHeight = contentHeight;
                finalImgWidth = finalImgHeight * canvasAspectRatio;
            }

            // Center the image
            const x = marginX + (contentWidth - finalImgWidth) / 2;
            const y = marginY + (contentHeight - finalImgHeight) / 2;

            pdf.addImage(imgData, 'PNG', x, y, finalImgWidth, finalImgHeight);
            pdf.save("invigilation-duty-roster.pdf");
            setIsGeneratingPdf(false);
        }).catch(err => {
            console.error("Error generating PDF:", err);
            setError("Sorry, there was an error generating the PDF. Please try again.");
            setIsGeneratingPdf(false);
        });
    };

    // --- Render Methods ---

    const renderDetailsForm = () => (
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-4xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Step 1: Exam Details & Teacher List</h2>
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="schoolName" className="block text-sm font-medium text-gray-700 mb-1">School Name</label>
                    <input type="text" id="schoolName" value={schoolName} onChange={e => setSchoolName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                </div>
                <div>
                    <label htmlFor="examName" className="block text-sm font-medium text-gray-700 mb-1">Examination Name</label>
                    <input type="text" id="examName" value={examName} onChange={e => setExamName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                </div>
                <div className="grid grid-cols-2 gap-4 md:col-span-2">
                    <div className="md:col-span-1">
                        <label htmlFor="examDate" className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input type="date" id="examDate" value={examDate} onChange={e => setExamDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                     <div className="md:col-span-1">
                        <label htmlFor="examTime" className="block text-sm font-medium text-gray-700 mb-1">Timings</label>
                        <input type="text" id="examTime" value={examTime} onChange={e => setExamTime(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                </div>
            </div>

             <div className="mt-6">
                <label className="block text-base font-medium text-gray-800 mb-2">Teacher List</label>
                {teachers.length > 0 ? (
                    <div className="mt-2 text-sm text-green-700 bg-green-50 p-3 rounded-lg">
                        Successfully loaded {teachers.length} teachers from the uploaded data.
                    </div>
                ) : (
                    <div className="mt-2 text-sm text-yellow-700 bg-yellow-50 p-3 rounded-lg">
                        No teachers found. Please go to "Upload Data" to upload staff information.
                    </div>
                )}
            </div>

            <div className="mt-6">
                <label className="block text-base font-medium text-gray-800 mb-2">Select Classes</label>
                 <div className="flex items-center gap-2 mb-4">
                    <input 
                        type="text" 
                        value={newClassName} 
                        onChange={e => setNewClassName(e.target.value)}
                        placeholder="e.g., Class 8-D"
                        className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <button onClick={handleAddClass} className="bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition duration-150 ease-in-out">
                        Add Class
                    </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4 border border-gray-200 rounded-lg bg-gray-50 max-h-48 overflow-y-auto">
                    {allClasses.map(c => (
                        <div key={c} className="flex items-center">
                            <input type="checkbox" id={`class-${c}`} checked={selectedClasses.includes(c)} onChange={() => handleClassToggle(c)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                            <label htmlFor={`class-${c}`} className="ml-2 block text-sm text-gray-900">{c}</label>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-6">
                <label htmlFor="teachersPerClass" className="block text-sm font-medium text-gray-700 mb-1">Invigilators Per Class</label>
                <input type="number" id="teachersPerClass" value={teachersPerClass} onChange={e => setTeachersPerClass(e.target.value)} min="1" className="w-full md:w-1/4 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            
            <div className="mt-4 border-t pt-4">
                 <button 
                    onClick={() => setShowHistory(true)} 
                    disabled={pastAssignments.length === 0}
                    className="text-indigo-600 hover:text-indigo-800 disabled:text-gray-400 disabled:cursor-not-allowed font-semibold"
                >
                    View Last Generated Duty Roster
                </button>
            </div>

            <div className="mt-8 text-right">
                <button onClick={handleProceedToAllocation} className="bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out">
                    Next: Assign Teachers &rarr;
                </button>
            </div>
        </div>
    );

    const renderAllocationForm = () => (
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-5xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Step 2: Assign Invigilators</h2>
            <p className="text-gray-600 mb-6">Assign an available teacher to each duty slot. Teachers assigned to a class in the previous roster will be disabled for that same class.</p>
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
            
            <div className="space-y-6">
                {duties.map(duty => (
                    <div key={duty.id} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                        <h3 className="font-bold text-lg text-indigo-700">{duty.className} (Room: {duty.room})</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                            {duty.teachers.map((teacher, teacherSlotIndex) => {
                                return (
                                <div key={teacherSlotIndex}>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Invigilator</label>
                                    <select value={teacher} onChange={(e) => handleTeacherChange(duty.id, teacherSlotIndex, e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                                        <option value="" disabled>Select a teacher</option>
                                        {teachers.map(t => {
                                            const isAssignedInCurrentPlan = assignedTeachers.includes(t) && teacher !== t;
                                            const wasInThisClassBefore = pastAssignments.some(pa => pa.teacherName === t && pa.className === duty.className);
                                            const isDisabled = isAssignedInCurrentPlan || wasInThisClassBefore;
                                            let title = '';
                                            if (isAssignedInCurrentPlan) title = 'Already assigned in this plan.';
                                            if (wasInThisClassBefore) title = 'Previously assigned to this class.';

                                            return (
                                                <option key={t} value={t} disabled={isDisabled} title={title} className={isDisabled ? 'text-gray-400' : ''}>
                                                    {t}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            )})}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex justify-between items-center">
                <button onClick={() => handleBack(1)} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition duration-150 ease-in-out">
                    &larr; Back
                </button>
                <button onClick={handleGeneratePlan} className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 ease-in-out">
                    Generate Final Plan
                </button>
            </div>
        </div>
    );
    
    const renderPreview = () => {
        const flatDuties = duties.flatMap(duty => 
            duty.teachers.map(teacher => ({
                teacherName: teacher,
                className: duty.className,
                room: duty.room
            }))
        ).filter(d => d.teacherName);

        return (
            <div className="w-full max-w-7xl" id="preview-page">
                <style>
                    {`
                    @media print {
                        @page {
                            size: A4 landscape;
                            margin: 10mm;
                        }
                        body {
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                        #main-container, #preview-page {
                            padding: 0;
                            margin: 0;
                            background-color: white;
                        }
                        .no-print {
                            display: none !important;
                        }
                        #spreadsheet-container {
                            border: 2px solid #000 !important;
                            box-shadow: none !important;
                            width: 100%;
                            height: 100%;
                            padding: 20px;
                        }
                        
                        /* START: Print Size Adjustments */
                        #spreadsheet-container h1 { font-size: 20pt; }
                        #spreadsheet-container h2 { font-size: 16pt; }
                        #spreadsheet-container h3 { font-size: 14pt; }
                        #spreadsheet-container table { font-size: 10pt; }
                        #spreadsheet-container th, #spreadsheet-container td {
                            padding: 4px 6px;
                        }
                        /* END: Print Size Adjustments */
                    }
                    `}
                </style>
            
                <div className="flex justify-between items-center mb-6 no-print">
                    <h2 className="text-2xl font-bold text-gray-800">Step 3: Final Duty Roster</h2>
                    <div className="flex space-x-2 md:space-x-4">
                        <button onClick={() => handleBack(2)} className="flex items-center justify-center bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition duration-150 ease-in-out">
                            <EditIcon /> Edit
                        </button>
                        <button 
                            onClick={handleDownloadPdf} 
                            disabled={!pdfLibsReady || isGeneratingPdf}
                            className="flex items-center justify-center bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out disabled:bg-indigo-300 disabled:cursor-not-allowed"
                        >
                            <DownloadIcon /> {isGeneratingPdf ? 'Generating...' : 'Download as PDF'}
                        </button>
                    </div>
                </div>
                
                <div className="p-4 bg-gray-200 rounded-lg no-print">
                    <div id="spreadsheet-container" className="bg-white p-8 border-2 border-gray-800">
                        <header className="text-center pb-4 mb-6">
                            <h1 className="text-3xl font-bold text-gray-900">{schoolName}</h1>
                            <h2 className="text-2xl text-gray-700 mt-2">Invigilation Duty Roster</h2>
                            <h3 className="text-xl text-gray-600 mt-1">{examName}</h3>
                            <div className="flex justify-center items-center mt-4">
                                <div className="border-2 border-gray-500 rounded-lg px-6 py-2 flex space-x-8">
                                    <p className="text-lg"><span className="font-bold">Date:</span> {new Date(examDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                                    <p className="text-lg"><span className="font-bold">Time:</span> {examTime}</p>
                                </div>
                            </div>
                        </header>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr>
                                        <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200 w-16">S.No.</th>
                                        <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200">Name of the Faculty</th>
                                        <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200">Class Assigned</th>
                                        <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200">Room No.</th>
                                        <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200">Signature</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {flatDuties.map((duty, index) => (
                                        <tr key={`${duty.teacherName}-${index}`}>
                                            <td className="border-2 border-gray-400 p-2 text-center">{index + 1}</td>
                                            <td className="border-2 border-gray-400 p-2">{duty.teacherName}</td>
                                            <td className="border-2 border-gray-400 p-2">{duty.className}</td>
                                            <td className="border-2 border-gray-400 p-2">{duty.room}</td>
                                            <td className="border-2 border-gray-400 p-2"></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <footer className="mt-16 text-gray-600">
                            <div className="flex justify-between items-end" style={{ paddingTop: '60px' }}>
                                <div className="text-center w-1/3">
                                    <p className="pt-8 border-t-2 border-gray-500">Signature</p>
                                    <p className="font-bold">(Principal)</p>
                                </div>
                                <div className="text-center w-1/3">
                                    <p className="pt-8 border-t-2 border-gray-500">Signature</p>
                                    <p className="font-bold">(Exam Coordinator)</p>
                                </div>
                            </div>
                        </footer>
                    </div>
                </div>
            </div>
        );
    }

    const renderHistoryModal = () => (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-800">Past Duty Roster</h2>
                    <p className="text-sm text-gray-500">This was the last roster generated and saved.</p>
                </div>
                <div className="p-6 overflow-y-auto">
                    {pastAssignments.length > 0 ? (
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr>
                                    <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200">Name of the Faculty</th>
                                    <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200">Class Assigned</th>
                                    <th className="border-2 border-gray-400 p-2 font-bold text-gray-700 uppercase bg-gray-200">Room No.</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pastAssignments.map((duty, index) => (
                                    <tr key={`${duty.teacherName}-${index}`}>
                                        <td className="border-2 border-gray-400 p-2">{duty.teacherName}</td>
                                        <td className="border-2 border-gray-400 p-2">{duty.className}</td>
                                        <td className="border-2 border-gray-400 p-2">{duty.room}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p>No history found.</p>
                    )}
                </div>
                <div className="p-4 bg-gray-50 border-t text-right">
                    <button onClick={() => setShowHistory(false)} className="bg-gray-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-700">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
    
    return (
        <div id="main-container" className="bg-gray-100 min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
            {step === 1 && renderDetailsForm()}
            {step === 2 && renderAllocationForm()}
            {step === 3 && renderPreview()}
            {showHistory && renderHistoryModal()}
        </div>
    );
}

export default InvigilationDuty;