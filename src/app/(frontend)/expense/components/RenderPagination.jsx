import { FaAngleLeft, FaAngleRight } from "react-icons/fa";

export const renderPagination = ({ currentPage, totalPages, setCurrentPage }) => {
  const pages = [];

  if (currentPage > 1) {
    pages.push(
      <button
        key="prev"
        onClick={() => setCurrentPage(currentPage - 1)}
        className="flex items-center gap-1 px-3 py-1.5 border rounded-lg text-gray-700 bg-white 
                   hover:bg-gray-100 transition"
      >
        <FaAngleLeft /> Prev
      </button>
    );
  }

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      pages.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`px-3 py-1.5 border rounded-lg transition ${
            i === currentPage
              ? "bg-gray-800 text-white border-gray-800"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
          }`}
        >
          {i}
        </button>
      );
    } else if (
      (i === currentPage - 2 && currentPage > 3) ||
      (i === currentPage + 2 && currentPage < totalPages - 2)
    ) {
      pages.push(
        <span key={`ellipsis-${i}`} className="mx-2 text-gray-500">
          ...
        </span>
      );
    }
  }

  if (currentPage < totalPages) {
    pages.push(
      <button
        key="next"
        onClick={() => setCurrentPage(currentPage + 1)}
        className="flex items-center gap-1 px-3 py-1.5 border rounded-lg text-gray-700 bg-white 
                   hover:bg-gray-100 transition"
      >
        Next <FaAngleRight />
      </button>
    );
  }

  return (
    <div className="flex flex-wrap gap-2 justify-center my-4">
      {pages}
    </div>
  );
};
