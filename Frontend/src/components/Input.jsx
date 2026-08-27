import { useId } from 'react';

export default function Input({
    label,
    ...props
}) {
    const id = useId();
    
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="text-sm font-medium text-gray-700">
                {label}
            </label>

            <input
                id={id}
                {...props}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
        </div>
    );
}