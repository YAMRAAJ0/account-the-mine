import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClipboard } from "@fortawesome/free-solid-svg-icons";
import { FaSearch } from "react-icons/fa";
import { AddComponent } from "../../components/button";

export default function Header({
  router,
  searchTerm,
  handleSearch,
  setShowCheckedModal,
  checkedExpenses,
  message,
  setMessage,
  clearAccountFilter,
}) {
  return (
    <div className="mb-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Title */}
        <h4 className="font-bold text-lg flex items-center gap-2 text-gray-800">
          <FontAwesomeIcon icon={faClipboard} />
          View All The Expenses
        </h4>

        {/* Search Input */}
        <div className="w-full md:w-1/3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
              <FaSearch />
            </span>
            <input
              type="text"
              placeholder="Search by Expense Name"
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-blue-500 
                         text-gray-700"
            />
          </div>
        </div>

        {/* Show Checked */}
        <div className="flex flex-col items-center">
          <button
            onClick={() => {
              if (checkedExpenses.length > 0) {
                setShowCheckedModal(true);
                setMessage(""); // clear old messages
              } else {
                setMessage("⚠ Please select at least one expense first.");
              }
            }}
            className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600 transition"
          >
            Show Checked
          </button>
          {message && (
            <span className="text-red-500 mt-1 text-sm">{message}</span>
          )}
        </div>

        {/* Clear Filter Button */}
        <button
          onClick={clearAccountFilter}
          className="bg-gray-200 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-300 transition"
        >
          Clear Account Filter
        </button>

        {/* Add Button */}
        <div>
          <AddComponent
            title="Add Expense"
            router={router}
            route="/expense/add"
          />
        </div>
      </div>
    </div>
  );
}
