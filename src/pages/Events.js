import React, { useState } from 'react';
import { Trash } from 'lucide-react';

const Events = ({ events, setEvents }) => {
    const [newEventName, setNewEventName] = useState('');
    const [newEventCost, setNewEventCost] = useState('');
    // State for the new date input
    const [newEventDate, setNewEventDate] = useState('');
    const [error, setError] = useState('');

    // Handle adding a new event/bill
    const handleAddEvent = (e) => {
        e.preventDefault();
        // Added date to the validation
        if (!newEventName || !newEventCost || isNaN(newEventCost) || !newEventDate) {
            setError("Please enter a valid name, cost, and date.");
            return;
        }
        const newEvent = { 
            id: Date.now(), 
            name: newEventName, 
            cost: parseFloat(newEventCost),
            // Date property for the new event
            date: newEventDate 
        };
        setEvents([...events, newEvent]);
        // Reset form fields and error message
        setNewEventName('');
        setNewEventCost('');
        setNewEventDate('');
        setError('');
    };

    // Handle deleting an event/bill
    const handleDeleteEvent = (id) => {
        setEvents(events.filter(event => event.id !== id));
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Expense Tracker</h1>
            
            {/* --- Add New Item Form --- */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">Add New Expense / Bill</h2>
                <form onSubmit={handleAddEvent} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Item/Bill Name</label>
                        <input 
                            type="text" 
                            value={newEventName} 
                            onChange={(e) => setNewEventName(e.target.value)} 
                            // (Fixed) Dynamic text color for light/dark modes
                            className="mt-1 block w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 text-gray-900 dark:text-white" 
                            placeholder="e.g., Electricity Bill" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Cost (₹)</label>
                        <input 
                            type="number" 
                            value={newEventCost} 
                            onChange={(e) => setNewEventCost(e.target.value)} 
                            // (Fixed) Dynamic text color for light/dark modes
                            className="mt-1 block w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 text-gray-900 dark:text-white" 
                            placeholder="e.g., 2500" 
                        />
                    </div>
                    {/* (Added) New Date Input Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                        <input 
                            type="date" 
                            value={newEventDate} 
                            onChange={(e) => setNewEventDate(e.target.value)} 
                            // (Fixed) Dynamic text color for light/dark modes
                            className="mt-1 block w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 text-gray-900 dark:text-white" 
                        />
                    </div>
                    <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition w-full md:col-span-4 mt-4">Add Item</button>
                </form>
                {error && <p className="text-red-500 mt-2">{error}</p>}
            </div>

            {/* --- Existing Items Table --- */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg overflow-x-auto">
                <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200 p-2">All Expenses</h2>
                <table className="w-full text-left text-gray-800 dark:text-gray-300">
                    <thead>
                        <tr className="border-b dark:border-gray-700">
                            <th className="p-4">Item/Bill Name</th>
                            {/* (Added) Date column header */}
                            <th className="p-4">Date</th>
                            <th className="p-4">Cost</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map(event => (
                            <tr key={event.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="p-4 font-medium">{event.name}</td>
                                {/* (Added) Date cell data */}
                                <td className="p-4">{event.date}</td>
                                <td className="p-4">₹{event.cost.toLocaleString()}</td>
                                <td className="p-4">
                                    <button onClick={() => handleDeleteEvent(event.id)} className="text-red-500 hover:text-red-700">
                                        <Trash size={20} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                         {events.length === 0 && (
                            <tr>
                                {/* (Modified) Updated colSpan */}
                                <td colSpan="4" className="text-center p-8 text-gray-500">No items added yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Events;