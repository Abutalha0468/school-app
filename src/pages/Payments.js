import React, { useState, useEffect, useMemo } from 'react';
// Note: This component requires jspdf and jspdf-autotable for PDF generation.
// Make sure to include them in your project, e.g., in your index.html:
// <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
// <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.23/jspdf.plugin.autotable.min.js"></script>


// --- Reusable Input Field Component ---
const InputField = ({ id, label, value, onChange }) => (
    <div className="relative">
      <input type="text" id={id} value={value} onChange={onChange} className="block w-full px-4 py-3 text-sm text-gray-900 bg-white dark:bg-gray-700/50 dark:text-gray-200 rounded-lg border-2 border-gray-300 dark:border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-red-600 peer" placeholder=" "/>
      <label htmlFor={id} className="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-gray-800 px-2 peer-focus:px-2 peer-focus:text-red-600 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-1">{label}</label>
    </div>
);

// --- Main Payments Component ---
const Payments = ({ setFinanceData, uploadedStudents, setUploadedStudents }) => {
    const [view, setView] = useState('form');
    const [studentName, setStudentName] = useState('');
    const [className, setClassName] = useState('');
    const [sec, setSec] = useState('');
    const [rollNo, setRollNo] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    
    const initialFees = [
      { id: 1, name: 'Admission Fee', amount: '', checked: false }, { id: 2, name: 'Books', amount: '', checked: false },
      { id: 3, name: 'Tie, Belt, I-Card Fee', amount: '', checked: false }, { id: 4, name: 'Uniform', amount: '', checked: false },
      { id: 5, name: 'Tuition Fee', amount: '', checked: true }, { id: 6, name: 'Examination Fee', amount: '', checked: false },
      { id: 7, name: 'Progress Report Card Fee', amount: '', checked: false }, { id: 8, name: 'Conveyance Charge', amount: '', checked: false },
      { id: 9, name: 'Hostel Fee', amount: '', checked: false }, { id: 10, name: 'Development Fee', amount: '', checked: false },
      { id: 11, name: 'Back Dues', amount: '', checked: false }, { id: 12, name: 'Absent Fine', amount: '', checked: false },
      { id: 13, name: 'Miscellaneous', amount: '', checked: false },
    ];
 
    const [feeItems, setFeeItems] = useState(initialFees);
    const [totalAmount, setTotalAmount] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const paidStudents = useMemo(() => 
        uploadedStudents.filter(s => s.payments && s.payments.length > 0)
    , [uploadedStudents]);

    const defaulterStudents = useMemo(() => 
        uploadedStudents.filter(s => !s.payments || s.payments.length === 0)
    , [uploadedStudents]);
    
    const paymentHistory = useMemo(() => 
        uploadedStudents.flatMap(s => 
            s.payments.map(p => ({
                ...p,
                name: s.name,
                class: s.class,
                section: s.section
            }))
        ).sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date))
    , [uploadedStudents]);
    
    useEffect(() => {
      const total = feeItems.reduce((acc, item) => item.checked && !isNaN(parseFloat(item.amount)) ? acc + parseFloat(item.amount) : acc, 0);
      setTotalAmount(total);
    }, [feeItems]);
 
    const handleFeeCheckboxChange = (id) => setFeeItems(feeItems.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
    const handleFeeAmountChange = (id, value) => setFeeItems(feeItems.map(item => item.id === id ? { ...item, amount: value } : item));
 
    const handleSubmitPayment = (e) => {
        e.preventDefault();
        if (!studentName || !className || !sec || !rollNo) {
            setError('Please fill all student details.'); return;
        }
        const checkedItems = feeItems.filter(item => item.checked && parseFloat(item.amount) > 0);
        if (checkedItems.length === 0) {
            setError('Please select and enter an amount for at least one fee item.'); return;
        }
        setError('');
        setIsProcessing(true);
 
        // --- This block replaces the backend API call ---
        setTimeout(() => {
            // Find the student in the centralized data and update their record
            setUploadedStudents(prevStudents => {
                return prevStudents.map(student => {
                    if (student.name === studentName && student.class === className && student.rollNo === rollNo) {
                        const newPayment = {
                            payment_id: Date.now(),
                            total_amount: totalAmount,
                            payment_method: paymentMethod,
                            payment_date: new Date().toISOString().split('T')[0],
                            particulars: checkedItems.map(item => item.name).join(', ')
                        };
                        return {
                            ...student,
                            payments: [...(student.payments || []), newPayment]
                        };
                    }
                    return student;
                });
            });

            // Update the main Finance dashboard data
            setFinanceData(prevData => {
                const methodKey = paymentMethod.toLowerCase();
                const updatedFees = JSON.parse(JSON.stringify(prevData.fees));
                updatedFees.daily[methodKey] += totalAmount;
                updatedFees.weekly[methodKey] += totalAmount;
                updatedFees.monthly[methodKey] += totalAmount;
                updatedFees.yearly[methodKey] += totalAmount;
                return { ...prevData, fees: updatedFees };
            });

            setSuccessMessage('Payment recorded successfully!');
            setIsProcessing(false);
            resetForm();

            setTimeout(() => {
                setSuccessMessage('');
                setView('dashboard');
            }, 2000);

        }, 1000);
    };
 
    const downloadPDF = (data, title, headers, bodyFields) => {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("PDF generation library not loaded.");
            return;
        }
        const doc = new window.jspdf.jsPDF();
        doc.text(title, 14, 16);
        doc.autoTable({
            head: [headers],
            body: data.map(item => bodyFields.map(field => {
                if (field === 'payment_date') return new Date(item[field]).toLocaleDateString();
                return item[field] || '';
            })),
            startY: 20,
        });
        doc.save(`${title.replace(/\s+/g, '_').toLowerCase()}.pdf`);
    };
 
    const resetForm = () => {
        setStudentName(''); setClassName(''); setSec(''); setRollNo('');
        setFeeItems(initialFees);
    };
 
    const renderForm = () => (
      <form onSubmit={handleSubmitPayment} className="grid md:grid-cols-2">
        <div className="p-6 md:p-8 border-r border-gray-200 dark:border-gray-700"><h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Student Information</h2><div className="space-y-6"><InputField id="studentName" label="Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} /><div className="grid grid-cols-1 sm:grid-cols-3 gap-6"><InputField id="className" label="Class" value={className} onChange={(e) => setClassName(e.target.value)} /><InputField id="sec" label="Sec." value={sec} onChange={(e) => setSec(e.target.value)} /><InputField id="rollNo" label="Roll No." value={rollNo} onChange={(e) => setRollNo(e.target.value)} /></div></div></div>
        <div className="bg-gray-50/50 dark:bg-gray-800/50 p-6 md:p-8"><h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Fee Particulars</h2><div className="space-y-3 max-h-[20rem] overflow-y-auto pr-3">{feeItems.map((item) => (<div key={item.id} className={`p-3 rounded-lg transition-all duration-300 ${item.checked ? 'bg-indigo-50 dark:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-700' : 'bg-white dark:bg-gray-700/50 border dark:border-gray-600'}`}><div className="flex items-center justify-between"><label className="flex items-center cursor-pointer"><input type="checkbox" checked={item.checked} onChange={() => handleFeeCheckboxChange(item.id)} className="h-5 w-5 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300"/><span className="ml-3 text-gray-800 dark:text-gray-200 font-medium">{item.name}</span></label>{item.checked && (<div className="w-32"><div className="relative"><span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">₹</span><input type="number" value={item.amount} onChange={(e) => handleFeeAmountChange(item.id, e.target.value)} className="form-input block w-full pl-7 pr-2 py-2 rounded-md text-right bg-transparent dark:text-gray-100" placeholder="0.00"/></div></div>)}</div></div>))}</div><div className="mt-6 pt-6 border-t-2 border-dashed dark:border-gray-700"><div className="grid grid-cols-2 gap-4 mb-4"><button type="button" onClick={() => setPaymentMethod('Cash')} className={`py-3 rounded-lg font-semibold transition-all ${paymentMethod === 'Cash' ? 'bg-red-600 text-white shadow-lg' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}>Cash</button><button type="button" onClick={() => setPaymentMethod('UPI')} className={`py-3 rounded-lg font-semibold transition-all ${paymentMethod === 'UPI' ? 'bg-red-600 text-white shadow-lg' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}>UPI</button></div><div className="flex justify-between items-center text-2xl font-bold text-gray-800 dark:text-white"><span>Total</span><span>₹{totalAmount.toFixed(2)}</span></div>{error && <p className="pt-2 text-sm text-red-600 text-center">{error}</p>}{successMessage && <p className="pt-2 text-sm text-green-600 text-center">{successMessage}</p>}<div className="mt-4"><button type="submit" disabled={isProcessing} className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-base font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-300 transform hover:-translate-y-0.5 disabled:bg-gray-400 disabled:cursor-not-allowed">{isProcessing ? 'Processing...' : `Submit Payment`}</button></div></div></div>
      </form>
    );
 
    const renderDashboard = () => (
      <div className="p-6 md:p-8">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Fee Dashboard</h2>
          <div className="grid md:grid-cols-2 gap-8">
              <div><div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold text-green-600">Paid Students ({paidStudents.length})</h3><button onClick={() => downloadPDF(paidStudents, 'Paid_Students', ['Name', 'Class', 'Roll No.', 'Amount', 'Date'], ['name', 'class', 'rollNo', 'total_amount', 'payment_date'])} className="text-sm bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-md hover:bg-green-200">Download PDF</button></div><div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 space-y-3 max-h-96 overflow-y-auto">{paidStudents.length > 0 ? paidStudents.map((s, i) => (<div key={s.id} className="p-3 border-b dark:border-gray-700"><div className="flex justify-between items-center"><p className="font-bold text-gray-800 dark:text-gray-200">{s.name}</p><p className="text-green-600 font-semibold">₹{s.payments.reduce((acc, p) => acc + p.total_amount, 0)}</p></div><p className="text-sm text-gray-500 dark:text-gray-400">Class: {s.class} {s.section} | Roll: {s.rollNo}</p></div>)) : <p className="text-center text-gray-500 py-8">No payment records found.</p>}</div></div>
              <div><div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold text-red-600">Fee Defaulters ({defaulterStudents.length})</h3><button onClick={() => downloadPDF(defaulterStudents, 'Fee_Defaulters', ['Name', 'Class', 'Roll No.'], ['name', 'class', 'rollNo'])} className="text-sm bg-red-100 text-red-700 font-semibold px-3 py-1 rounded-md hover:bg-red-200">Download PDF</button></div><div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 space-y-3 max-h-96 overflow-y-auto">{defaulterStudents.length > 0 ? defaulterStudents.map((s, i) => (<div key={s.id} className="p-3 border-b dark:border-gray-700"><p className="font-bold text-gray-800 dark:text-gray-200">{s.name}</p><p className="text-sm text-gray-500 dark:text-gray-400">Class: {s.class} {s.section} | Roll: {s.rollNo}</p></div>)) : <p className="text-center text-gray-500 py-8">No defaulters found.</p>}</div></div>
          </div>
      </div>
    );
    
    const renderHistory = () => (
      <div className="p-6 md:p-8">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Payment History</h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md max-h-[500px] overflow-y-auto">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                  <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-700 sticky top-0"><tr><th scope="col" className="px-6 py-3">Student</th><th scope="col" className="px-6 py-3">Amount</th><th scope="col" className="px-6 py-3">Method</th><th scope="col" className="px-6 py-3">Date</th><th scope="col" className="px-6 py-3">Particulars</th></tr></thead>
                  <tbody>
                      {paymentHistory.length > 0 ? paymentHistory.map(p => (
                          <tr key={p.payment_id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700"><td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{p.name}<br/><span className="font-normal text-gray-500 dark:text-gray-400">Class: {p.class} {p.section}</span></td><td className="px-6 py-4 font-bold">₹{p.total_amount}</td><td className="px-6 py-4">{p.payment_method}</td><td className="px-6 py-4">{new Date(p.payment_date).toLocaleDateString()}</td><td className="px-6 py-4 text-xs">{p.particulars}</td></tr>
                      )) : <tr><td colSpan="5" className="text-center py-10">No history found.</td></tr>}
                  </tbody>
              </table>
          </div>
      </div>
    );
 
    return (
        <div>
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-gray-200/60 dark:shadow-black/20 overflow-hidden">
                <div className="p-4 border-b dark:border-gray-700 flex justify-center space-x-2 sm:space-x-4 bg-gray-50/50 dark:bg-gray-900/30">
                    <button onClick={() => setView('form')} className={`px-4 sm:px-6 py-2 rounded-full font-semibold transition-all ${view === 'form' ? 'bg-red-600 text-white shadow-md' : 'bg-transparent text-gray-600 dark:text-gray-300'}`}>Payment Form</button>
                    <button onClick={() => setView('dashboard')} className={`px-4 sm:px-6 py-2 rounded-full font-semibold transition-all ${view === 'dashboard' ? 'bg-red-600 text-white shadow-md' : 'bg-transparent text-gray-600 dark:text-gray-300'}`}>Dashboard</button>
                    <button onClick={() => setView('history')} className={`px-4 sm:px-6 py-2 rounded-full font-semibold transition-all ${view === 'history' ? 'bg-red-600 text-white shadow-md' : 'bg-transparent text-gray-600 dark:text-gray-300'}`}>History</button>
                </div>
                {view === 'form' && renderForm()}
                {view === 'dashboard' && renderDashboard()}
                {view === 'history' && renderHistory()}
            </div>
        </div>
    );
}

export default Payments;