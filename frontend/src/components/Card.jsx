export default function Card({ children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-lg shadow-md border border-green-100 p-6 ${className}`}
    >
      {children}
    </div>
  );
}
