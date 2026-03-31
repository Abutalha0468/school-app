import React, { useState, useEffect, useMemo } from 'react';

// Removed the local initialStaffData as state is now managed by the parent (App.js)
// const initialStaffData = [...];

const formatCurrency = (number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(number);
};

const StaffStatCard = ({ title, value, icon, color, onClick, isActive }) => (
    <div
      className={`bg-white p-6 rounded-2xl shadow-md flex items-center space-x-4 transition-all duration-300 ${onClick ? 'cursor-pointer transform hover:scale-105 hover:shadow-lg' : ''} ${isActive ? 'ring-2 ring-indigo-500 shadow-lg' : 'ring-0'}`}
      onClick={onClick}
    >
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
);

const PrincipalCard = ({ staff, onEdit }) => (
    <div className="bg-white p-6 rounded-2xl shadow-md border-2 border-indigo-500 relative">
        <h3 className="text-lg font-semibold text-indigo-700 border-b pb-2 mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
            School Principal
        </h3>
        <button onClick={() => onEdit('Principal')} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors" title="Re-assign Principal">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
        </button>
        {staff ? (
            <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 flex items-center justify-center rounded-full font-bold text-xl">
                    {staff.name.charAt(0)}
                </div>
                <div>
                    <p className="font-bold text-gray-900">{`${staff.name} ${staff.surname}`}</p>
                    <p className="text-sm text-gray-500">{staff.subject || staff.department}</p>
                </div>
            </div>
        ) : <p className="text-gray-500">Not Assigned</p> }
    </div>
);

const InchargeCard = ({ title, staff, onEdit, roleType }) => (
    <div className="bg-white p-6 rounded-2xl shadow-md relative">
      <h3 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4">{title}</h3>
        <button onClick={() => onEdit(roleType)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors" title={`Re-assign ${title}`}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
      </button>
      {staff ? (
          <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-100 text-gray-600 flex items-center justify-center rounded-full font-bold text-xl">
              {staff.name.charAt(0)}
              </div>
              <div>
              <p className="font-bold text-gray-900">{`${staff.name} ${staff.surname}`}</p>
              <p className="text-sm text-gray-500">{staff.subject || staff.department}</p>
              </div>
          </div>
      ) : <p className="text-gray-500">Not Assigned</p> }
    </div>
);

const StaffMemberCard = ({ staff, onEdit, onDelete, onView }) => (
    <div className="bg-white p-5 rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center space-x-4">
        <div className={`w-14 h-14 ${staff.role === 'Teaching' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'} flex items-center justify-center rounded-full font-bold text-2xl flex-shrink-0`}>
          {staff.name.charAt(0)}
        </div>
        <div className="flex-1">
          <p className="font-bold text-lg text-gray-900">{`${staff.name} ${staff.surname}`}</p>
          <p className="text-sm text-gray-600">{staff.subject || staff.department}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-semibold text-gray-800">{formatCurrency(staff.salary)}</p>
          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${staff.role === 'Teaching' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
            {staff.role}
          </span>
        </div>
         <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2 ml-4">
          <button onClick={() => onView(staff)} className="p-2 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-colors" title="View Details">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
          </button>
          <button onClick={() => onEdit(staff)} className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors" title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
          </button>
          <button onClick={() => onDelete(staff.id)} className="p-2 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-full transition-colors" title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
          </button>
        </div>
      </div>
    </div>
);

const StaffFormModal = ({ isOpen, onClose, onSave, staff }) => {
    const [formData, setFormData] = useState({});
    const [errors, setErrors] = useState({});

    useEffect(() => {
      const emptyForm = { name: '', surname: '', role: 'Teaching', salary: '', keyRole: 'None', subject: '', department: '', presentAddress: '', permanentAddress: '', qualification: '', mobileNo: '', dob: '', gender: 'Male', age: '', emailId: '', joiningDate: '', maritalStatus: 'Single', experience: '', aadharNumber: '', bankAccountNumber: '', ifscCode: '', bloodGroup: '' };
      setFormData(staff || emptyForm);
      setErrors({});
    }, [staff, isOpen]);

    if (!isOpen) return null;

    const validateField = (name, value) => {
      let error = '';
      switch (name) {
        case 'emailId':
          if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Email is not valid.';
          break;
        case 'mobileNo':
          if (value && !/^\d{10}$/.test(value)) error = 'Mobile number must be 10 digits.';
          break;
        case 'aadharNumber':
          if (value && !/^\d{12}$/.test(value.replace(/\s/g, ''))) error = 'Aadhar number must be 12 digits.';
          break;
        default: break;
      }
      return error;
    };

    const handleChange = (e) => {
      const { name, value } = e.target;
      const error = validateField(name, value);
      setFormData(prev => ({ ...prev, [name]: value }));
      setErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      const formErrors = Object.keys(formData).reduce((acc, key) => {
          const error = validateField(key, formData[key]);
          if (error) acc[key] = error;
          return acc;
      }, {});

      if (Object.keys(formErrors).length > 0) {
          setErrors(formErrors);
          return;
      }
      onSave(formData);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-4xl m-4 max-h-[90vh] overflow-y-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{staff ? 'Edit Staff Member' : 'Add New Staff'}</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="First Name" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                  <input type="text" name="surname" value={formData.surname} onChange={handleChange} placeholder="Surname" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                  <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  <input type="number" name="age" value={formData.age} onChange={handleChange} placeholder="Age" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"><option>Male</option><option>Female</option><option>Other</option></select>
                  <select name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"><option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option></select>
                  <input type="text" name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} placeholder="Blood Group (e.g. O+)" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  <div>
                      <input type="text" name="aadharNumber" value={formData.aadharNumber} onChange={handleChange} placeholder="Aadhar Number" className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${errors.aadharNumber ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-indigo-500'}`} />
                      {errors.aadharNumber && <p className="text-red-500 text-xs mt-1">{errors.aadharNumber}</p>}
                  </div>
                  <div>
                      <input type="email" name="emailId" value={formData.emailId} onChange={handleChange} placeholder="Email ID" className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${errors.emailId ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-indigo-500'}`} />
                      {errors.emailId && <p className="text-red-500 text-xs mt-1">{errors.emailId}</p>}
                  </div>
                  <div>
                      <input type="tel" name="mobileNo" value={formData.mobileNo} onChange={handleChange} placeholder="Mobile Number" className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${errors.mobileNo ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-indigo-500'}`} />
                      {errors.mobileNo && <p className="text-red-500 text-xs mt-1">{errors.mobileNo}</p>}
                  </div>
                  <textarea name="presentAddress" value={formData.presentAddress} onChange={handleChange} placeholder="Present Address" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-2 lg:col-span-1" rows="3"></textarea>
                  <textarea name="permanentAddress" value={formData.permanentAddress} onChange={handleChange} placeholder="Permanent Address" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-2 lg:col-span-1" rows="3"></textarea>
                  <select name="role" value={formData.role} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"><option value="Teaching">Teaching</option><option value="Non-Teaching">Non-Teaching</option></select>
                  {formData.role === 'Teaching' ? (
                      <input type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="Subject (e.g., Physics)" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  ) : (
                      <input type="text" name="department" value={formData.department} onChange={handleChange} placeholder="Department" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  )}
                   <select name="keyRole" value={formData.keyRole} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"><option value="None">None</option><option value="Principal">Principal</option><option value="Higher Standard Incharge">Higher Standard Incharge</option><option value="Lower Standard Incharge">Lower Standard Incharge</option></select>
                  <input type="text" name="qualification" value={formData.qualification} onChange={handleChange} placeholder="Qualification" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <input type="text" name="experience" value={formData.experience} onChange={handleChange} placeholder="Experience (e.g., 5 years)" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <input type="number" name="salary" value={formData.salary} onChange={handleChange} placeholder="Salary" className="w-full px-4 py-2 border border-gray-300 rounded-lg" required />
                  <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <input type="text" name="bankAccountNumber" value={formData.bankAccountNumber} onChange={handleChange} placeholder="Bank Account Number" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  <input type="text" name="ifscCode" value={formData.ifscCode} onChange={handleChange} placeholder="IFSC Code" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>
              <div className="flex justify-end space-x-4 pt-4">
                  <button type="button" onClick={onClose} className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition">Cancel</button>
                  <button type="submit" className="px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition">Save</button>
              </div>
          </form>
        </div>
      </div>
    );
};

const StaffConfirmationModal = ({ isOpen, onClose, onConfirm, message }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm m-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Are you sure?</h3>
                <p className="text-gray-600 mb-6">{message}</p>
                <div className="flex justify-end space-x-4">
                    <button onClick={onClose} className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition">Cancel</button>
                    <button onClick={onConfirm} className="px-6 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition">Delete</button>
                </div>
            </div>
        </div>
    );
};

const ReassignModal = ({ isOpen, onClose, onSave, role, staffList, currentHolderId }) => {
    const [selectedStaffId, setSelectedStaffId] = useState(currentHolderId || '');
    useEffect(() => { setSelectedStaffId(currentHolderId || ''); }, [currentHolderId, isOpen]);
    if (!isOpen) return null;
    const handleSubmit = (e) => { e.preventDefault(); onSave(role, selectedStaffId); };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md m-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Re-assign {role}</h2>
                <form onSubmit={handleSubmit}>
                    <p className="text-gray-600 mb-4">Select a new staff member for this role.</p>
                    <select value={selectedStaffId} onChange={(e) => setSelectedStaffId(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="" disabled>Select a staff member</option>
                        {staffList.map(staff => (<option key={staff.id} value={staff.id}>{`${staff.name} ${staff.surname}`}</option>))}
                    </select>
                    <div className="flex justify-end space-x-4 pt-6">
                        <button type="button" onClick={onClose} className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition">Cancel</button>
                        <button type="submit" className="px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition">Save Assignment</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const StaffDetailModal = ({ isOpen, onClose, staff }) => {
    if (!isOpen || !staff) return null;
    const DetailItem = ({ label, value }) => (
        <div><p className="text-sm font-medium text-gray-500">{label}</p><p className="text-md text-gray-800">{value || 'N/A'}</p></div>
    );
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl m-4 max-h-[90vh] overflow-y-auto">
                <div className="p-8">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-4">
                            <div className={`w-20 h-20 ${staff.role === 'Teaching' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'} flex items-center justify-center rounded-full font-bold text-4xl flex-shrink-0`}>{staff.name.charAt(0)}</div>
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">{`${staff.name} ${staff.surname}`}</h2>
                                <p className="text-lg text-indigo-600">{staff.subject || staff.department}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                    </div>
                    <div className="mt-8 space-y-8">
                        <div>
                            <h3 className="text-xl font-semibold text-gray-800 border-b pb-2 mb-4">Personal Details</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                <DetailItem label="Date of Birth" value={staff.dob} /><DetailItem label="Age" value={staff.age} /><DetailItem label="Gender" value={staff.gender} /><DetailItem label="Marital Status" value={staff.maritalStatus} /><DetailItem label="Blood Group" value={staff.bloodGroup} /><DetailItem label="Aadhar Number" value={staff.aadharNumber} />
                            </div>
                        </div>
                        <div>
                             <h3 className="text-xl font-semibold text-gray-800 border-b pb-2 mb-4">Contact & Address</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                 <div><DetailItem label="Email ID" value={staff.emailId} /><div className="mt-4"><DetailItem label="Mobile Number" value={staff.mobileNo} /></div></div>
                                 <div><DetailItem label="Present Address" value={staff.presentAddress} /><div className="mt-4"><DetailItem label="Permanent Address" value={staff.permanentAddress} /></div></div>
                             </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-gray-800 border-b pb-2 mb-4">Professional Details</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                <DetailItem label="Role" value={staff.role} /><DetailItem label="Key Role" value={staff.keyRole} /><DetailItem label="Qualification" value={staff.qualification} /><DetailItem label="Experience" value={staff.experience} /><DetailItem label="Joining Date" value={staff.joiningDate} /><DetailItem label="Salary" value={formatCurrency(staff.salary)} />
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-gray-800 border-b pb-2 mb-4">Bank Details</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                <DetailItem label="Bank Account Number" value={staff.bankAccountNumber} /><DetailItem label="IFSC Code" value={staff.ifscCode} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StaffManagement = ({ staffList, setStaffList }) => {
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [staffToDeleteId, setStaffToDeleteId] = useState(null);
    const [filter, setFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
    const [roleToReassign, setRoleToReassign] = useState('');
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [viewingStaff, setViewingStaff] = useState(null);

    // Now uses the prop passed from the parent component
    const totalStaff = staffList.length;
    const teachingStaffCount = staffList.filter(s => s.role === 'Teaching').length;
    const nonTeachingStaffCount = totalStaff - teachingStaffCount;
    const totalSalaries = staffList.reduce((acc, curr) => acc + (curr.salary || 0), 0);
    const principal = staffList.find(s => s.keyRole === 'Principal');
    const higherIncharge = staffList.find(s => s.keyRole === 'Higher Standard Incharge');
    const lowerIncharge = staffList.find(s => s.keyRole === 'Lower Standard Incharge');

    const filteredStaffList = staffList.filter(staff => {
        const roleMatch = filter === 'All' || staff.role === filter;
        const searchMatch = `${staff.name} ${staff.surname}`.toLowerCase().includes(searchQuery.toLowerCase());
        return roleMatch && searchMatch;
    });

    const teachingStaffList = staffList.filter(s => s.role === 'Teaching');

    const handleAddNew = () => { setEditingStaff(null); setIsFormModalOpen(true); };
    const handleEdit = (staff) => { setEditingStaff(staff); setIsFormModalOpen(true); };
    const handleDelete = (id) => { setStaffToDeleteId(id); setIsConfirmOpen(true); };
    const handleViewDetails = (staff) => { setViewingStaff(staff); setIsDetailModalOpen(true); };

    const confirmDelete = () => {
        setStaffList(staffList.filter(s => s.id !== staffToDeleteId));
        setIsConfirmOpen(false); setStaffToDeleteId(null);
    };

    const handleSave = (staffData) => {
        let updatedList = [...staffList];
        if (staffData.keyRole && staffData.keyRole !== 'None') {
            const previousHolderIndex = updatedList.findIndex(s => s.keyRole === staffData.keyRole && s.id !== staffData.id);
            if (previousHolderIndex !== -1) updatedList[previousHolderIndex] = { ...updatedList[previousHolderIndex], keyRole: 'None' };
        }
        if (staffData.id) {
            const staffIndex = updatedList.findIndex(s => s.id === staffData.id);
            if (staffIndex !== -1) updatedList[staffIndex] = staffData;
        } else {
            updatedList.push({ ...staffData, id: Date.now() });
        }
        setStaffList(updatedList);
        setIsFormModalOpen(false);
        setEditingStaff(null);
    };

    const handleOpenReassignModal = (role) => {
        setRoleToReassign(role);
        setIsReassignModalOpen(true);
    };

    const handleReassignSave = (role, newStaffId) => {
        const newId = parseInt(newStaffId);
        let updatedList = [...staffList];
        const currentHolderIndex = updatedList.findIndex(s => s.keyRole === role);
        if (currentHolderIndex !== -1) updatedList[currentHolderIndex] = { ...updatedList[currentHolderIndex], keyRole: 'None' };
        const newHolderIndex = updatedList.findIndex(s => s.id === newId);
        if (newHolderIndex !== -1) updatedList[newHolderIndex] = { ...updatedList[newHolderIndex], keyRole: role };
        setStaffList(updatedList);
        setIsReassignModalOpen(false);
        setRoleToReassign('');
    };

    return (
        <div className="bg-gray-50 font-sans">
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <section>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Overall Statistics</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StaffStatCard title="Total Staff" value={totalStaff} color="bg-blue-100" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} onClick={() => setFilter('All')} isActive={filter === 'All'} />
                        <StaffStatCard title="Teaching Staff" value={teachingStaffCount} color="bg-green-100" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-5.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-5.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>} onClick={() => setFilter('Teaching')} isActive={filter === 'Teaching'} />
                        <StaffStatCard title="Non-Teaching Staff" value={nonTeachingStaffCount} color="bg-yellow-100" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>} onClick={() => setFilter('Non-Teaching')} isActive={filter === 'Non-Teaching'} />
                        <StaffStatCard title="Total Salaries (Monthly)" value={formatCurrency(totalSalaries)} color="bg-red-100" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
                    </div>
                </section>
                <section className="mt-10">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Key Leadership & Responsibilities</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <PrincipalCard staff={principal} onEdit={handleOpenReassignModal} />
                        <InchargeCard title="Higher Standard Incharge" staff={higherIncharge} onEdit={handleOpenReassignModal} roleType="Higher Standard Incharge" />
                        <InchargeCard title="Lower Standard Incharge" staff={lowerIncharge} onEdit={handleOpenReassignModal} roleType="Lower Standard Incharge" />
                    </div>
                </section>
                <section className="mt-10">
                    <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
                        <h2 className="text-xl font-semibold text-gray-800">{filter === 'All' ? 'Staff Directory' : `Showing ${filter} Staff`}</h2>
                        <div className="w-full sm:w-auto flex-grow sm:flex-grow-0 sm:max-w-xs">
                            <div className="relative"><input type="text" placeholder="Search by name..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" /><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg></div></div>
                        </div>
                        <button onClick={handleAddNew} className="flex-shrink-0 flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-indigo-700"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg><span>Add Staff</span></button>
                    </div>
                    <div className="space-y-4">
                        {filteredStaffList.length > 0 ? (
                            filteredStaffList.map(staff => (<StaffMemberCard key={staff.id} staff={staff} onEdit={handleEdit} onDelete={handleDelete} onView={handleViewDetails} />))
                        ) : (
                            <div className="text-center py-10 bg-white rounded-2xl shadow-sm">
                                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No staff found</h3>
                                <p className="mt-1 text-sm text-gray-500">No staff members match your current search and filter criteria.</p>
                            </div>
                        )}
                    </div>
                </section>
            </main>
            <StaffFormModal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} onSave={handleSave} staff={editingStaff} />
            <StaffConfirmationModal isOpen={isConfirmOpen} onClose={() => setIsConfirmOpen(false)} onConfirm={confirmDelete} message="This will permanently delete the staff member's record." />
            <ReassignModal isOpen={isReassignModalOpen} onClose={() => setIsReassignModalOpen(false)} onSave={handleReassignSave} role={roleToReassign} staffList={teachingStaffList} currentHolderId={roleToReassign === 'Principal' ? principal?.id : roleToReassign === 'Higher Standard Incharge' ? higherIncharge?.id : lowerIncharge?.id} />
            <StaffDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} staff={viewingStaff} />
        </div>
    );
}

export default StaffManagement;