export const mockData = {
    students: {
        '2024': [
            { id: 1, name: 'Aarav Sharma', class: '10', section: 'A', admissionDate: '2024-04-01', concession: 5000 },
            { id: 2, name: 'Diya Patel', class: '9', section: 'B', admissionDate: '2024-04-02', concession: 0 },
        ],
        '2023': [
            { id: 6, name: 'Isha Reddy', class: '8', section: 'A', admissionDate: '2023-04-10', concession: 0 },
        ]
    },
    academics: {
        classes: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
        sections: ['A', 'B', 'C'],
        subjects: ['Maths', 'Science', 'English', 'History', 'Geography', 'Computer Science'],
        teachers: [
            { id: 1, name: 'Mr. Sharma', subject: 'Maths' }, { id: 2, name: 'Ms. Gupta', subject: 'Science' },
        ]
    },
    finance: {
        fees: { daily: { online: 15000, cash: 5000 }, weekly: { online: 85000, cash: 25000 }, monthly: { online: 350000, cash: 120000 }, yearly: { online: 4200000, cash: 1500000 },},
        expenses: { daily: 8000, weekly: 45000, monthly: 200000, yearly: 2400000,},
        classFees: { '10': { course: 'Science Stream', total: 75000, installments: [30000, 25000, 20000] }, '12': { course: 'Commerce Stream', total: 80000, installments: [35000, 25000, 20000] },}
    },
    events: [
        { id: 1, name: 'Annual Sports Day', cost: 150000 },
        { id: 2, name: 'Science Exhibition', cost: 75000 },
    ]
};

export const initialStaffData = [
    { 
      id: 1, name: 'Evelyn', surname: 'Reed', role: 'Teaching', salary: 75000, keyRole: 'Principal', subject: 'Physics', department: '',
      presentAddress: '123 Science Lane, Innovation City', permanentAddress: '123 Science Lane, Innovation City', qualification: 'Ph.D. in Physics',
      mobileNo: '9876543210', dob: '1975-05-20', gender: 'Female', age: 49, emailId: 'evelyn.reed@example.com', joiningDate: '2010-07-15',
      maritalStatus: 'Married', experience: '15 years', aadharNumber: '1234 5678 9012', bankAccountNumber: '1122334455', ifscCode: 'ABCD0001234', bloodGroup: 'O+'
    },
    { 
      id: 2, name: 'Samuel', surname: 'Green', role: 'Teaching', salary: 62000, keyRole: 'Higher Standard Incharge', subject: 'Mathematics', department: '',
      presentAddress: '456 Math Avenue, Logic Town', permanentAddress: '789 Old Town Road, Logic Town', qualification: 'M.Sc. in Mathematics',
      mobileNo: '9876543211', dob: '1982-11-30', gender: 'Male', age: 41, emailId: 'samuel.green@example.com', joiningDate: '2015-08-01',
      maritalStatus: 'Single', experience: '9 years', aadharNumber: '2345 6789 0123', bankAccountNumber: '2233445566', ifscCode: 'BCDE0002345', bloodGroup: 'A+'
    },
    { 
      id: 3, name: 'Clara', surname: 'Bell', role: 'Teaching', salary: 58000, keyRole: 'Lower Standard Incharge', subject: 'Head Teacher, English', department: '',
      presentAddress: '789 English St, Grammar Ville', permanentAddress: '789 English St, Grammar Ville', qualification: 'M.A. in English, B.Ed.',
      mobileNo: '9876543212', dob: '1985-02-10', gender: 'Female', age: 39, emailId: 'clara.bell@example.com', joiningDate: '2018-06-20',
      maritalStatus: 'Married', experience: '6 years', aadharNumber: '3456 7890 1234', bankAccountNumber: '3344556677', ifscCode: 'CDEF0003456', bloodGroup: 'B+'
    },
    { 
      id: 4, name: 'John', surname: 'Davis', role: 'Non-Teaching', salary: 35000, keyRole: 'None', subject: '', department: 'Administration',
      presentAddress: '101 Admin Block, Central City', permanentAddress: '202 Maple Drive, Suburbia', qualification: 'B.Com',
      mobileNo: '9876543213', dob: '1990-09-15', gender: 'Male', age: 33, emailId: 'john.davis@example.com', joiningDate: '2020-02-10',
      maritalStatus: 'Single', experience: '4 years', aadharNumber: '4567 8901 2345', bankAccountNumber: '4455667788', ifscCode: 'DEFG0004567', bloodGroup: 'AB+'
    },
];