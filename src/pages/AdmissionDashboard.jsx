import React, { useState, useEffect } from 'react';

const AdmissionDashboard = () => {
  const [students, setStudents] = useState([]);
  const [currentView, setCurrentView] = useState('dashboard');
  const [editStudent, setEditStudent] = useState(null);

  useEffect(() => {
    // This part of the code is for PWA functionality, and should work in a single file setup.
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' })
          .then(registration => {
            console.log('SW registered: ', registration);
          })
          .catch(registrationError => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }

    const manifest = {
      short_name: 'Admissions',
      name: 'Admission Dashboard',
      icons: [
        { src: '/icon.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
      ],
      start_url: '.',
      display: 'standalone',
      theme_color: '#000000',
      background_color: '#ffffff'
    };
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = 'data:application/json;base64,' + btoa(JSON.stringify(manifest));
    document.head.appendChild(link);
  }, []);

  const getDashboardData = () => {
    const admissionsByYear = students.reduce((acc, student) => {
      const year = new Date(student.dateOfJoining).getFullYear();
      acc[year] = (acc[year] || 0) + 1;
      return acc;
    }, {});
    
    const admissionsByClass = students.reduce((acc, student) => {
      const className = student.admissionInClass;
      acc[className] = (acc[className] || 0) + 1;
      return acc;
    }, {});

    return { totalAdmissions: students.length, admissionsByYear, admissionsByClass };
  };

  const handleAddStudent = (studentData) => {
    const newStudent = { ...studentData, id: Date.now().toString() };
    setStudents([...students, newStudent]);
    setCurrentView('dashboard');
  };

  const handleDeleteStudent = (id) => {
    setStudents(students.filter(student => student.id !== id));
  };

  const handleEditStudent = (student) => {
    setEditStudent(student);
    setCurrentView('addStudent');
  };

  const handleUpdateStudent = (updatedData) => {
    setStudents(students.map(student => student.id === updatedData.id ? updatedData : student));
    setEditStudent(null);
    setCurrentView('history');
  };

  const Dashboard = () => {
    const { totalAdmissions, admissionsByYear, admissionsByClass } = getDashboardData();
    const currentYear = new Date().getFullYear();
    const years = Object.keys(admissionsByYear).sort((a, b) => b - a);

    return React.createElement('div', { className: 'p-8 space-y-8 max-w-7xl mx-auto' },
      React.createElement('h1', { className: 'text-4xl font-extrabold text-gray-800 text-center' }, 'Admission Dashboard'),
      React.createElement('div', { className: 'grid md:grid-cols-3 gap-6' },
        React.createElement('div', { className: 'bg-blue-100 p-6 rounded-2xl shadow-lg border border-blue-200' },
          React.createElement('h2', { className: 'text-xl font-semibold text-blue-800' }, 'Total Admissions'),
          React.createElement('p', { className: 'text-5xl font-bold text-blue-900 mt-2' }, totalAdmissions)
        ),
        React.createElement('div', { className: 'bg-green-100 p-6 rounded-2xl shadow-lg border border-green-200' },
          React.createElement('h2', { className: 'text-xl font-semibold text-green-800' }, `Admissions This Year (${currentYear})`),
          React.createElement('p', { className: 'text-5xl font-bold text-green-900 mt-2' }, admissionsByYear[currentYear] || 0)
        ),
        React.createElement('div', { className: 'bg-purple-100 p-6 rounded-2xl shadow-lg border border-purple-200' },
          React.createElement('h2', { className: 'text-xl font-semibold text-purple-800' }, 'Classes Admitted'),
          React.createElement('p', { className: 'text-5xl font-bold text-purple-900 mt-2' }, Object.keys(admissionsByClass).length)
        )
      ),
      
      React.createElement('div', { className: 'bg-white p-8 rounded-2xl shadow-2xl border border-gray-200' },
        React.createElement('h2', { className: 'text-2xl font-bold text-gray-800 mb-6' }, 'Admissions by Year'),
        React.createElement('div', { className: 'grid md:grid-cols-2 lg:grid-cols-4 gap-6' },
          years.length > 0 ? (
            years.map(year => (
              React.createElement('div', { key: year, className: 'bg-gray-50 p-4 rounded-xl shadow-inner border border-gray-100' },
                React.createElement('p', { className: 'text-sm font-medium text-gray-500' }, year),
                React.createElement('p', { className: 'text-2xl font-bold text-gray-700 mt-1' }, admissionsByYear[year])
              )
            ))
          ) : (
            React.createElement('p', { className: 'text-gray-500' }, 'No data available for past years.')
          )
        )
      ),
      
      React.createElement('div', { className: 'bg-white p-8 rounded-2xl shadow-2xl border border-gray-200' },
        React.createElement('h2', { className: 'text-2xl font-bold text-gray-800 mb-6' }, 'Admissions by Class'),
        React.createElement('div', { className: 'grid md:grid-cols-2 lg:grid-cols-4 gap-6' },
          Object.keys(admissionsByClass).length > 0 ? (
            Object.keys(admissionsByClass).map(className => (
              React.createElement('div', { key: className, className: 'bg-gray-50 p-4 rounded-xl shadow-inner border border-gray-100' },
                React.createElement('p', { className: 'text-sm font-medium text-gray-500' }, `Class ${className}`),
                React.createElement('p', { className: 'text-2xl font-bold text-gray-700 mt-1' }, admissionsByClass[className])
              )
            ))
          ) : (
            React.createElement('p', { className: 'text-gray-500' }, 'No data available for classes.')
          )
        )
      )
    );
  };

  const AddStudentForm = () => {
    const [formData, setFormData] = useState(
      editStudent || {
        studentName: '',
        fatherName: '',
        motherName: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        mobileNo: '',
        admissionNo: '',
        aadharNumber: '',
        admissionInClass: '',
        motherTongue: '',
        nationality: '',
        identificationMarks: '',
        dateOfApplication: '',
        dateOfJoining: '',
      }
    );

    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      if (editStudent) {
        handleUpdateStudent(formData);
      } else {
        handleAddStudent(formData);
      }
    };

    return React.createElement('div', { className: 'p-8 max-w-4xl mx-auto' },
      React.createElement('h1', { className: 'text-3xl font-bold text-gray-800 text-center mb-8' },
        editStudent ? 'Edit Student Details' : 'Add New Student'
      ),
      React.createElement('form', { onSubmit: handleSubmit, className: 'bg-white p-8 rounded-2xl shadow-2xl border border-gray-200 space-y-6' },
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Admission No.'),
            React.createElement('input', { type: 'text', name: 'admissionNo', value: formData.admissionNo, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Aadhar Number'),
            React.createElement('input', { type: 'text', name: 'aadharNumber', value: formData.aadharNumber, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Date of Application'),
            React.createElement('input', { type: 'date', name: 'dateOfApplication', value: formData.dateOfApplication, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Date of Joining'),
            React.createElement('input', { type: 'date', name: 'dateOfJoining', value: formData.dateOfJoining, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          )
        ),

        React.createElement('hr', { className: 'my-6 border-gray-200' }),
        
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Student Name'),
            React.createElement('input', { type: 'text', name: 'studentName', value: formData.studentName, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Father\'s Name'),
            React.createElement('input', { type: 'text', name: 'fatherName', value: formData.fatherName, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Mother\'s Name'),
            React.createElement('input', { type: 'text', name: 'motherName', value: formData.motherName, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Date of Birth'),
            React.createElement('input', { type: 'date', name: 'dateOfBirth', value: formData.dateOfBirth, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Gender'),
            React.createElement('select',
              {
                name: 'gender',
                value: formData.gender,
                onChange: handleChange,
                required: true,
                className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
              },
              React.createElement('option', { value: '' }, 'Select Gender'),
              React.createElement('option', { value: 'Male' }, 'Male'),
              React.createElement('option', { value: 'Female' }, 'Female'),
              React.createElement('option', { value: 'Other' }, 'Other')
            )
          ),
          
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Address'),
            React.createElement('input', { type: 'text', name: 'address', value: formData.address, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Mobile No.'),
            React.createElement('input', { type: 'tel', name: 'mobileNo', value: formData.mobileNo, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Admission in Class'),
            React.createElement('input', { type: 'text', name: 'admissionInClass', value: formData.admissionInClass, onChange: handleChange, required: true, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Mother Tongue'),
            React.createElement('input', { type: 'text', name: 'motherTongue', value: formData.motherTongue, onChange: handleChange, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Nationality'),
            React.createElement('input', { type: 'text', name: 'nationality', value: formData.nationality, onChange: handleChange, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          ),
          React.createElement('div', { className: 'flex flex-col' },
            React.createElement('label', { className: 'text-sm font-medium text-gray-700 mb-1' }, 'Identification Marks'),
            React.createElement('input', { type: 'text', name: 'identificationMarks', value: formData.identificationMarks, onChange: handleChange, className: 'p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors' })
          )
        ),
        
        React.createElement('div', { className: 'flex justify-end pt-4' },
          React.createElement('button',
            {
              type: 'submit',
              className: 'bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition transform hover:scale-105'
            },
            editStudent ? 'Update' : 'Save', ' Student'
          )
        )
      )
    );
  };

  const History = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterYear, setFilterYear] = useState('');
    const [filterClass, setFilterClass] = useState('');
    const [viewingStudent, setViewingStudent] = useState(null);

    const years = [...new Set(students.map(s => new Date(s.dateOfJoining).getFullYear()))].sort((a, b) => b - a);
    const classes = [...new Set(students.map(s => s.admissionInClass))].sort();

    const filteredStudents = students.filter(student => {
      const matchesSearch = student.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          student.admissionNo.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesYear = filterYear ? new Date(student.dateOfJoining).getFullYear().toString() === filterYear : true;
      const matchesClass = filterClass ? student.admissionInClass === filterClass : true;
      return matchesSearch && matchesYear && matchesClass;
    });

    const ActionButton = ({ onClick, children, bgColor, hoverBgColor }) => (
      React.createElement('button',
        {
          onClick: onClick,
          className: `p-2 rounded-full text-white transition-colors duration-200 ${bgColor} hover:${hoverBgColor} shadow-md`
        },
        children
      )
    );

    const ViewStudentModal = ({ student, onClose }) => {
      if (!student) return null;
      return React.createElement('div', { className: 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50' },
        React.createElement('div', { className: 'bg-white p-8 rounded-2xl shadow-2xl max-w-2xl w-full' },
          React.createElement('div', { className: 'flex justify-between items-center mb-6' },
            React.createElement('h2', { className: 'text-2xl font-bold text-gray-800' }, 'Student Details'),
            React.createElement('button', { onClick: onClose, className: 'text-gray-500 hover:text-gray-800 transition-colors' },
              React.createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '24', height: '24', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', className: 'lucide lucide-x' },
                React.createElement('path', { d: 'M18 6 6 18' }),
                React.createElement('path', { d: 'm6 6 12 12' })
              )
            )
          ),
          React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700' },
            Object.entries(student).map(([key, value]) => (
              React.createElement('div', { key: key },
                React.createElement('p', { className: 'text-sm font-medium text-gray-500 capitalize' }, `${key.replace(/([A-Z])/g, ' $1').trim()}:`),
                React.createElement('p', { className: 'text-base font-semibold text-gray-900' }, value)
              )
            ))
          ),
          React.createElement('div', { className: 'flex justify-end mt-6' },
            React.createElement('button', { onClick: onClose, className: 'bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-full transition-colors' }, 'Close')
          )
        )
      );
    };

    return React.createElement('div', { className: 'p-8 max-w-7xl mx-auto' },
      React.createElement('h1', { className: 'text-3xl font-bold text-gray-800 text-center mb-8' }, 'Admission History'),
      React.createElement('div', { className: 'flex flex-col md:flex-row gap-4 mb-6' },
        React.createElement('input', {
          type: 'text',
          placeholder: 'Search by name or admission no...',
          value: searchTerm,
          onChange: e => setSearchTerm(e.target.value),
          className: 'flex-1 p-3 border border-gray-300 rounded-full shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
        }),
        React.createElement('select',
          {
            value: filterYear,
            onChange: e => setFilterYear(e.target.value),
            className: 'p-3 border border-gray-300 rounded-full shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
          },
          React.createElement('option', { value: '' }, 'Filter by Year'),
          years.map(year => React.createElement('option', { key: year, value: year }, year))
        ),
        React.createElement('select',
          {
            value: filterClass,
            onChange: e => setFilterClass(e.target.value),
            className: 'p-3 border border-gray-300 rounded-full shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
          },
          React.createElement('option', { value: '' }, 'Filter by Class'),
          classes.map(cls => React.createElement('option', { key: cls, value: cls }, cls))
        )
      ),
      
      filteredStudents.length > 0 ? (
        React.createElement('div', { className: 'bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200' },
          React.createElement('table', { className: 'min-w-full divide-y divide-gray-200' },
            React.createElement('thead', { className: 'bg-gray-50' },
              React.createElement('tr', null,
                React.createElement('th', { className: 'px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider' }, 'Name'),
                React.createElement('th', { className: 'px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider' }, 'Admission No.'),
                React.createElement('th', { className: 'px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider' }, 'Class'),
                React.createElement('th', { className: 'px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider' }, 'Joining Date'),
                React.createElement('th', { className: 'px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider' }, 'Actions')
              )
            ),
            React.createElement('tbody', { className: 'bg-white divide-y divide-gray-200' },
              filteredStudents.map(student => (
                React.createElement('tr', { key: student.id, className: 'hover:bg-gray-50 transition-colors duration-150' },
                  React.createElement('td', { className: 'px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900' }, student.studentName),
                  React.createElement('td', { className: 'px-6 py-4 whitespace-nowrap text-sm text-gray-500' }, student.admissionNo),
                  React.createElement('td', { className: 'px-6 py-4 whitespace-nowrap text-sm text-gray-500' }, student.admissionInClass),
                  React.createElement('td', { className: 'px-6 py-4 whitespace-nowrap text-sm text-gray-500' }, student.dateOfJoining),
                  React.createElement('td', { className: 'px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2' },
                    React.createElement(ActionButton, { onClick: () => setViewingStudent(student), bgColor: 'bg-blue-500', hoverBgColor: 'bg-blue-600' },
                      React.createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', className: 'lucide lucide-eye' },
                        React.createElement('path', { d: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z' }),
                        React.createElement('circle', { cx: '12', cy: '12', r: '3' })
                      )
                    ),
                    React.createElement(ActionButton, { onClick: () => handleEditStudent(student), bgColor: 'bg-yellow-500', hoverBgColor: 'bg-yellow-600' },
                      React.createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', className: 'lucide lucide-pen-line' },
                        React.createElement('path', { d: 'M12 20h9' }),
                        React.createElement('path', { d: 'M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z' })
                      )
                    ),
                    React.createElement(ActionButton, { onClick: () => handleDeleteStudent(student.id), bgColor: 'bg-red-500', hoverBgColor: 'bg-red-600' },
                      React.createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', className: 'lucide lucide-trash-2' },
                        React.createElement('path', { d: 'M3 6h18' }),
                        React.createElement('path', { d: 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6' }),
                        React.createElement('path', { d: 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2' }),
                        React.createElement('line', { x1: '10', x2: '10', y1: '11', y2: '17' }),
                        React.createElement('line', { x1: '14', x2: '14', y1: '11', y2: '17' })
                      )
                    )
                  )
                )
              ))
            )
          )
        )
      ) : (
        React.createElement('p', { className: 'text-center text-gray-500 mt-10 text-lg' }, 'No students found. Add a new student to get started!')
      ),
      React.createElement(ViewStudentModal, { student: viewingStudent, onClose: () => setViewingStudent(null) })
    );
  };

  const Navbar = () => (
    React.createElement('nav', { className: 'bg-white p-4 shadow-xl border-b border-gray-200 sticky top-0 z-50' },
      React.createElement('div', { className: 'container mx-auto flex justify-between items-center' },
        React.createElement('h1', { className: 'text-2xl font-bold text-gray-800' }, 'Admissions'),
        React.createElement('div', { className: 'space-x-4' },
          React.createElement('button',
            {
              onClick: () => setCurrentView('dashboard'),
              className: `py-2 px-4 rounded-full font-medium transition-colors duration-200 ${currentView === 'dashboard' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'}`
            },
            'Dashboard'
          ),
          React.createElement('button',
            {
              onClick: () => setCurrentView('addStudent'),
              className: `py-2 px-4 rounded-full font-medium transition-colors duration-200 ${currentView === 'addStudent' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'}`
            },
            'Add Student'
          ),
          React.createElement('button',
            {
              onClick: () => setCurrentView('history'),
              className: `py-2 px-4 rounded-full font-medium transition-colors duration-200 ${currentView === 'history' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'}`
            },
            'History'
          )
        )
      )
    )
  );

  return React.createElement('div', { className: 'min-h-screen bg-gray-50 font-sans' },
    React.createElement(Navbar, null),
    React.createElement('div', { className: 'pt-4 pb-16' },
      currentView === 'dashboard' && React.createElement(Dashboard, null),
      currentView === 'addStudent' && React.createElement(AddStudentForm, null),
      currentView === 'history' && React.createElement(History, null)
    )
  );
};

export default AdmissionDashboard;
