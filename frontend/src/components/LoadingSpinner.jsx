export default function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 bg-green-500 rounded-full animate-pulse opacity-75"></div>
        <div className="absolute inset-1 bg-white rounded-full animate-spin border-4 border-transparent border-t-green-950"></div>
      </div>
      <p className="text-green-950 font-medium">{text}</p>
    </div>
  );
}
