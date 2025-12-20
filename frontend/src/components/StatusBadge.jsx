export default function StatusBadge({ status }) {
  const statusStyles = {
    running: "bg-green-100 text-green-900 border border-gray-300",
    stopped: "bg-red-100 text-red-900 border border-red-300",
    paused: "bg-yellow-100 text-yellow-900 border border-yellow-300",
    error: "bg-red-100 text-red-900 border border-red-300",
  };

  const displayStatus = status || "unknown";
  const style =
    statusStyles[displayStatus] ||
    "bg-gray-100 text-gray-900 border border-gray-300";

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${style}`}>
      {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
    </span>
  );
}
