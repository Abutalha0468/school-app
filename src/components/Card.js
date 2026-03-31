import React from 'react';

/**
 * A reusable card component for displaying key metrics.
 * @param {object} props - The component props.
 * @param {string} props.title - The title of the card.
 * @param {string|number} props.value - The main value to display.
 * @param {React.ReactNode} props.icon - The icon to display on the card.
 * @param {string} props.color - The background color class for the card.
 * @param {React.ReactNode} [props.children] - Optional content to render at the bottom of the card.
 */
const Card = ({ title, value, icon, color, children }) => (
    <div className={`${color} text-white p-6 rounded-xl shadow-lg flex flex-col justify-between transition-transform transform hover:scale-105`}>
        <div>
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg opacity-90">{title}</h3>
                <div className="p-2 bg-white/20 rounded-full">
                    {icon}
                </div>
            </div>
            <p className="text-4xl font-bold mt-2">{value}</p>
        </div>
        {children && <div className="mt-4">{children}</div>}
    </div>
);

export default Card;
