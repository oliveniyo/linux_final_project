import { HiOutlineServer } from "react-icons/hi";

export default function Navbar() {
  return (
    <nav className="bg-green-950 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-green-500 p-2 rounded-lg">
            <HiOutlineServer className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">VBox Manager</h1>
        </div>
        <div className="text-green-100 text-sm">
          Virtual Machine Management System
        </div>
      </div>
    </nav>
  );
}
