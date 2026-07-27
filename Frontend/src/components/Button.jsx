export default function Button({
    children,
    type = "button",
    ...props
}) {
    return (
        <button
            type={type}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            {...props}
        >
            {children}
        </button>
    );
}