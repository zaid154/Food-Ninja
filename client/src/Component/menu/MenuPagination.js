import { FN_SPRING, m } from "../MotionPrimitives";

const MenuPagination = ({ currentPage, pagination, startItem, endItem, onPageChange }) => {
  const getPaginationItems = () => {
    const total = pagination.totalPages;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, "...", total];
    if (currentPage >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
    return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", total];
  };

  return (
    <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100 text-xs text-slate-600">
      <div>
        Showing <span className="font-bold text-slate-900">{startItem}</span> to{" "}
        <span className="font-bold text-slate-900">{endItem}</span> of{" "}
        <span className="font-bold text-slate-900">{pagination.totalItems}</span> dishes
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          <m.button
            type="button"
            whileHover={currentPage > 1 ? { x: -2 } : undefined}
            whileTap={currentPage > 1 ? { scale: 0.95 } : undefined}
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-xs text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Prev</span>
          </m.button>

          {getPaginationItems().map((item, idx) =>
            item === "..." ? (
              <span key={`ellipsis-${idx}`} className="h-8 w-8 flex items-center justify-center font-bold text-xs text-slate-400 select-none">
                •••
              </span>
            ) : (
              <m.button
                key={item}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => onPageChange(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`relative h-8 min-w-[32px] px-2.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                  item === currentPage
                    ? "text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                {item === currentPage && (
                  <m.span layoutId="menu-active-page" transition={FN_SPRING} className="absolute inset-0 rounded-lg bg-emerald-600 shadow-xs" />
                )}
                <span className="relative z-10">{item}</span>
              </m.button>
            )
          )}

          <m.button
            type="button"
            whileHover={currentPage < pagination.totalPages ? { x: 2 } : undefined}
            whileTap={currentPage < pagination.totalPages ? { scale: 0.95 } : undefined}
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= pagination.totalPages}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-xs text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <span>Next</span>
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </m.button>
        </div>
      )}
    </div>
  );
};

export default MenuPagination;
