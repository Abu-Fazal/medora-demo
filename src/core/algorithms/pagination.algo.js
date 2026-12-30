import { DEFAULT_PAGE_SIZE } from '../config/constants';

/**
 * Lightweight slice/cursor pagination helper designed for large SKU tables.
 */
export function paginate(items = [], page = 1, pageSize = DEFAULT_PAGE_SIZE) {
  const safeSize = Math.max(1, Number(pageSize) || DEFAULT_PAGE_SIZE);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const startIndex = (currentPage - 1) * safeSize;
  const endIndex = Math.min(startIndex + safeSize, totalItems);

  return {
    items: items.slice(startIndex, endIndex),
    page: currentPage,
    pageSize: safeSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex,
    hasPrev: currentPage > 1,
    hasNext: currentPage < totalPages
  };
}
