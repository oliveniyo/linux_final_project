import { HiOutlineInbox } from "react-icons/hi";

export default function EmptyState({
  title = "No items found",
  message = "Get started by creating a new item",
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="bg-green-50 p-6 rounded-full mb-4">
        <HiOutlineInbox className="h-12 w-12 text-green-950" />
      </div>
      <h3 className="text-xl font-semibold text-green-950 mb-2">{title}</h3>
      <p className="text-gray-700 text-center max-w-md">{message}</p>
    </div>
  );
}
