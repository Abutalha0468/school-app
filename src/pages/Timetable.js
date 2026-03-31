import React, { useState, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const TimetableSystem = () => {
    // --- Configuration ---
    const [classes] = useState(['10', '9', '8']);
    const [sections] = useState(['A', 'B', 'C']);
    const [days] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
    
    // --- State ---
    const [periods, setPeriods] = useState(['1st', '2nd', '3rd', '4th', '5th', '6th', '7th']);
    const [view, setView] = useState('class'); 
    const [selectedClass, setSelectedClass] = useState('10');
    const [selectedSection, setSelectedSection] = useState('A');
    const [selectedSubjects, setSelectedSubjects] = useState([]); 
    const [selectedTeacher, setSelectedTeacher] = useState('');

    const [subjects, setSubjects] = useState(['Hindi', 'Telugu', 'Maths', 'Science', 'Social Science', 'Urdu', 'EVS']);
    const [newSubInput, setNewSubInput] = useState('');

    const [staffMapping] = useState({
        'Hindi': 'Shahida', 'Telugu': 'Anoj Sir', 'Maths': 'John Doe',
        'Science': 'Sarah Khan', 'Social Science': 'Robert M.',
        'Urdu': 'Zoya', 'EVS': 'Priya'
    });

    const [globalTimetable, setGlobalTimetable] = useState({});
    const [tempTable, setTempTable] = useState({}); 
    const [isEditing, setIsEditing] = useState(false);
    const [breaks] = useState([{ type: 'RECESS', afterPeriod: '4th', duration: '30 MINUTES' }]);
    
    const [periodTimings, setPeriodTimings] = useState({
        '1st': { start: '08:00 AM', end: '08:30 AM' }, '2nd': { start: '08:30 AM', end: '09:00 AM' },
        '3rd': { start: '09:00 AM', end: '09:30 AM' }, '4th': { start: '09:30 AM', end: '10:00 AM' },
        '5th': { start: '10:30 AM', end: '11:00 AM' }, '6th': { start: '11:00 AM', end: '11:30 AM' },
        '7th': { start: '11:30 AM', end: '12:00 PM' },
    });

    // --- Actions ---
    const addSubject = () => {
        if (newSubInput && !subjects.includes(newSubInput)) {
            setSubjects([...subjects, newSubInput]);
            setNewSubInput('');
        }
    };

    const deleteSubject = (sub) => {
        setSubjects(subjects.filter(s => s !== sub));
        setSelectedSubjects(selectedSubjects.filter(i => i !== sub));
    };

    const addPeriod = () => {
        const next = `${periods.length + 1}th`;
        setPeriodTimings(prev => ({ ...prev, [next]: { start: '00:00 AM', end: '00:00 AM' } }));
        setPeriods(prev => [...prev, next]);
    };

    const generateRandomly = () => {
        if (selectedSubjects.length === 0) return alert("Select subjects first!");
        const newSchedule = {};
        days.forEach(day => {
            newSchedule[day] = {};
            let pool = []; let lastSub = "";
            periods.forEach(p => {
                if (pool.length === 0) pool = [...selectedSubjects].sort(() => Math.random() - 0.5);
                let idx = (pool[0] === lastSub && pool.length > 1) ? 1 : 0;
                const picked = pool.splice(idx, 1)[0];
                newSchedule[day][p] = { subject: picked };
                lastSub = picked;
            });
        });
        setTempTable(newSchedule);
        setIsEditing(true);
    };

    const startManualGenerate = () => {
        setTempTable({}); 
        setIsEditing(true);
    };

    const saveToGlobal = (classKey) => {
        setGlobalTimetable(prev => ({ ...prev, [classKey]: tempTable }));
        setIsEditing(false);
        alert(`Timetable saved for ${classKey}`);
    };

    const teacherSchedule = useMemo(() => {
        const schedule = {};
        days.forEach(day => {
            schedule[day] = {};
            periods.forEach(p => {
                Object.keys(globalTimetable).forEach(classKey => {
                    const cell = globalTimetable[classKey]?.[day]?.[p];
                    if (cell && staffMapping[cell.subject] === selectedTeacher) {
                        schedule[day][p] = { subject: cell.subject, classLabel: classKey };
                    }
                });
            });
        });
        return schedule;
    }, [globalTimetable, selectedTeacher, periods, staffMapping]);

    // --- PDF Logic: Lite Text, Brackets, and Bold Lines ---
    const downloadPDF = (title, data, isTeacherView = false) => {
        const doc = new jsPDF('l', 'mm', 'a4');
        const breakPos = breaks[0].afterPeriod;

        doc.setFontSize(18);
        doc.setTextColor(0, 33, 71);
        doc.text(title, 14, 15);

        const headRow = ['Periods'];
        periods.forEach((p, idx) => {
            headRow.push(`${p}\n(${periodTimings[p]?.start || '00:00'}-${periodTimings[p]?.end || '00:00'})`);
            if (p === breakPos) {
                const bStart = periodTimings[p]?.end || '';
                const bNext = periods[idx+1];
                const bEnd = periodTimings[bNext]?.start || '';
                headRow.push(`${breaks[0].type}\n(${bStart}-${bEnd})`);
            }
        });

        const body = days.map(day => {
            const row = [day];
            periods.forEach(p => {
                const cell = data[day]?.[p];
                if (cell) {
                    const subject = cell.subject.toUpperCase();
                    const info = isTeacherView ? cell.classLabel : (staffMapping[cell.subject] || '');
                    // Simple newline formatting ensures the library prints them stacked correctly ONCE
                    row.push(`${subject}\n(${info})`); 
                } else { row.push('-'); }
                if (p === breakPos) row.push('');
            });
            return row;
        });

        autoTable(doc, {
            startY: 25,
            head: [headRow],
            body: body,
            theme: 'grid',
            styles: { 
                fontSize: 8, 
                halign: 'center', 
                valign: 'middle', 
                fontStyle: 'normal', // Lite/Normal text for everything
                lineWidth: 0.5,      // Bold/Thick grid lines
                lineColor: [0, 33, 71] 
            },
            headStyles: { fillColor: [0, 33, 71], textColor: [255, 255, 255], fontStyle: 'bold' },
            columnStyles: { 0: { fontStyle: 'bold' } }
        });
        doc.save(`${title.replace(/ /g, '_')}.pdf`);
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 font-sans text-sm">
            {/* Navigation Tabs */}
            <div className="flex bg-[#002147] p-1 rounded-t-lg shadow-lg">
                {['class', 'teacher', 'admin'].map(v => (
                    <button key={v} onClick={() => {setView(v); setIsEditing(false);}} className={`flex-1 py-3 font-bold uppercase transition-all ${view === v ? 'bg-white text-[#002147]' : 'text-white hover:bg-blue-900'}`}>
                        {v === 'admin' ? 'View All Timetables' : `${v} View`}
                    </button>
                ))}
            </div>

            <div className="bg-white p-6 rounded-b-lg shadow-xl grid grid-cols-12 gap-6">
                {view !== 'admin' && (
                    <div className="col-span-12 lg:col-span-3 space-y-6 border-r pr-6">
                        <section>
                            <h3 className="bg-[#002147] text-white p-2 font-bold mb-2 uppercase">1. Subjects</h3>
                            <div className="border p-2 rounded max-h-48 overflow-y-auto bg-gray-50 mb-2">
                                {subjects.map(s => (
                                    <div key={s} className="flex items-center justify-between p-1 hover:bg-white rounded group">
                                        <label className="flex items-center gap-2 text-xs cursor-pointer flex-1">
                                            <input type="checkbox" checked={selectedSubjects.includes(s)} onChange={(e) => e.target.checked ? setSelectedSubjects([...selectedSubjects, s]) : setSelectedSubjects(selectedSubjects.filter(i => i !== s))} />
                                            {s}
                                        </label>
                                        <button onClick={() => deleteSubject(s)} className="text-red-500 font-bold opacity-0 group-hover:opacity-100 px-2">×</button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-1">
                                <input type="text" className="border p-1 flex-1 text-xs outline-none" value={newSubInput} onChange={e => setNewSubInput(e.target.value)} placeholder="Add New..." />
                                <button onClick={addSubject} className="bg-blue-600 text-white px-3 rounded text-lg font-bold">+</button>
                            </div>
                        </section>

                        <section className="space-y-2">
                            <h3 className="bg-[#002147] text-white p-2 font-bold uppercase">2. Configuration</h3>
                            {view === 'class' ? (
                                <div className="grid grid-cols-2 gap-2">
                                    <select className="border p-1" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>{classes.map(c => <option key={c} value={c}>Class {c}</option>)}</select>
                                    <select className="border p-1" value={selectedSection} onChange={e => setSelectedSection(e.target.value)}>{sections.map(s => <option key={s} value={s}>Sec {s}</option>)}</select>
                                </div>
                            ) : (
                                <select className="w-full border p-1" value={selectedTeacher} onChange={e => setSelectedTeacher(e.target.value)}>
                                    <option value="">Select Teacher Name</option>
                                    {Array.from(new Set(Object.values(staffMapping))).map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            )}
                            {view === 'class' && (
                                <>
                                    <button onClick={generateRandomly} className="w-full bg-purple-700 text-white py-2 font-bold rounded uppercase text-[11px] shadow">Random Generate</button>
                                    <button onClick={startManualGenerate} className="w-full bg-white text-[#002147] py-2 font-bold rounded border-2 border-[#002147] uppercase text-[11px] hover:bg-gray-50">Manual Clear/Enter</button>
                                </>
                            )}
                        </section>
                        <button onClick={addPeriod} className="w-full bg-blue-500 text-white py-2 font-bold rounded shadow uppercase hover:bg-blue-600">+ Add Period</button>
                    </div>
                )}

                <div className={`${view === 'admin' ? 'col-span-12' : 'col-span-12 lg:col-span-9'}`}>
                    {view === 'admin' ? (
                        <div className="space-y-12">
                            {classes.map(c => sections.map(s => (
                                <TimetableGrid 
                                    key={`${c}-${s}`} 
                                    classKey={`${c}-${s}`} 
                                    title={`CLASS: ${c} - SECTION: ${s}`} 
                                    data={globalTimetable[`${c}-${s}`] || {}} 
                                    isAdmin={true} 
                                    onEdit={() => {
                                        setTempTable(globalTimetable[`${c}-${s}`] || {});
                                        setSelectedClass(c); setSelectedSection(s);
                                        setView('class'); setIsEditing(true);
                                    }}
                                    downloadPDF={downloadPDF}
                                    periods={periods}
                                    periodTimings={periodTimings}
                                    setPeriodTimings={setPeriodTimings}
                                    breaks={breaks}
                                    staffMapping={staffMapping}
                                />
                            )))}
                        </div>
                    ) : (
                        <TimetableGrid 
                            title={view === 'teacher' ? `TEACHER: ${selectedTeacher || 'SELECT STAFF'}` : `CLASS: ${selectedClass} - SECTION: ${selectedSection}`} 
                            data={view === 'teacher' ? teacherSchedule : (isEditing ? tempTable : (globalTimetable[`${selectedClass}-${selectedSection}`] || {}))} 
                            classKey={`${selectedClass}-${selectedSection}`}
                            isTeacherView={view === 'teacher'}
                            isEditing={isEditing}
                            setTempTable={setTempTable}
                            saveToGlobal={saveToGlobal}
                            downloadPDF={downloadPDF}
                            staffMapping={staffMapping}
                            subjects={subjects}
                            periods={periods}
                            periodTimings={periodTimings}
                            setPeriodTimings={setPeriodTimings}
                            breaks={breaks}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Grid Component ---
const TimetableGrid = ({ data, title, classKey, isTeacherView, isEditing, setTempTable, saveToGlobal, downloadPDF, staffMapping, subjects, periods, periodTimings, setPeriodTimings, breaks, isAdmin, onEdit }) => (
    <div className="bg-[#002147] p-1 rounded-sm shadow-2xl mt-4">
        <div className="bg-[#002147] text-white py-2 flex justify-between items-center px-4">
            <span className="font-bold text-lg uppercase">{title}</span>
            <div className="flex gap-2">
                {isAdmin && <button onClick={onEdit} className="bg-blue-500 text-[10px] px-3 py-1 rounded font-bold border border-white">EDIT CLASS</button>}
                {/* SAVE BUTTON VISIBLE BESIDE PDF */}
                {!isTeacherView && <button onClick={() => saveToGlobal(classKey)} className="bg-green-600 text-[10px] px-4 py-1 rounded font-bold border border-white">SAVE</button>}
                <button onClick={() => downloadPDF(title, data, isTeacherView)} className="bg-red-600 text-[10px] px-4 py-1 rounded font-bold border border-white">PDF DOWNLOAD</button>
            </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white table-fixed">
                <thead>
                    <tr className="bg-[#002147] text-white h-10">
                        <th className="border border-white p-2 w-24 text-sm">Periods</th>
                        {periods.map(p => (
                            <React.Fragment key={p}>
                                <th className="border border-white p-1 text-base">{p}</th>
                                {breaks[0].afterPeriod === p && <th className="bg-[#002147] w-12"></th>}
                            </React.Fragment>
                        ))}
                    </tr>
                    <tr className="bg-[#FFC107] text-black">
                        <th className="border border-[#002147] p-1 font-bold text-base text-center">Time</th>
                        {periods.map(p => (
                            <React.Fragment key={p}>
                                <th className="border border-[#002147] p-0 font-bold h-16">
                                    <div className="flex flex-col h-full">
                                        <input type="text" className="bg-transparent text-center w-full flex-1 outline-none" defaultValue={periodTimings[p]?.start} onBlur={(e) => setPeriodTimings(prev => ({...prev, [p]: {...prev[p], start: e.target.value}}))} />
                                        <div className="bg-white text-red-600 border-y border-[#002147] py-0.5 text-[10px]">To</div>
                                        <input type="text" className="bg-transparent text-center w-full flex-1 outline-none" defaultValue={periodTimings[p]?.end} onBlur={(e) => setPeriodTimings(prev => ({...prev, [p]: {...prev[p], end: e.target.value}}))} />
                                    </div>
                                </th>
                                {breaks[0].afterPeriod === p && (
                                    <th className="bg-[#002147] text-white relative">
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="[writing-mode:vertical-lr] rotate-180 font-bold text-[10px] uppercase">
                                                {breaks[0].type} - {breaks[0].duration}
                                            </div>
                                        </div>
                                    </th>
                                )}
                            </React.Fragment>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                        <tr key={day} className="h-16">
                            <td className="border border-gray-300 font-bold p-2 bg-gray-50 text-xs">{day}</td>
                            {periods.map(p => (
                                <React.Fragment key={p}>
                                    <td className="border border-gray-300 text-center p-1">
                                        {isEditing && !isTeacherView ? (
                                            <select className="text-[10px] w-full border border-gray-300 rounded" value={data[day]?.[p]?.subject || ''} onChange={e => setTempTable(prev => ({...prev, [day]: {...(prev[day] || {}), [p]: {subject: e.target.value}}}))}>
                                                <option value="">- Sub -</option>
                                                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        ) : (
                                            <>
                                                <div className="font-bold text-gray-800 text-sm">{data[day]?.[p]?.subject || ''}</div>
                                                <div className="text-[9px] text-gray-500 italic uppercase">
                                                    {data[day]?.[p]?.subject ? `(${isTeacherView ? data[day]?.[p]?.classLabel : (staffMapping[data[day]?.[p]?.subject] || '')})` : ''}
                                                </div>
                                            </>
                                        )}
                                    </td>
                                    {breaks[0].afterPeriod === p && <td className="bg-[#002147]"></td>}
                                </React.Fragment>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

export default TimetableSystem;