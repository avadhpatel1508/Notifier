export default function StatCard({
  title,
  value,
  color,
}) {
  return (
    <div className="rounded-xl bg-white shadow p-6">

      <p className="text-gray-500">{title}</p>

      <h2
        className={`mt-3 text-4xl font-bold ${color}`}
      >
        {value}
      </h2>

    </div>
  );
}