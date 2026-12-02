export interface PaginationBarProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  isLoading?: boolean;
  label?: string;
  limits?: number[];
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function PaginationBar({
  page,
  limit,
  total,
  totalPages,
  hasPreviousPage,
  hasNextPage,
  isLoading = false,
  label = "records",
  limits = [10, 25, 50],
  onPageChange,
  onLimitChange,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(totalPages || 1, 1);
  const safePage = Math.max(page || 1, 1);

  return (
    <div className="pagination-bar">
      <div className="pagination-info">
        <span>
          Total {total ?? 0} {label}
        </span>
        <span>
          Page {safePage} of {safeTotalPages}
        </span>
      </div>

      <div className="pagination-actions">
        <select
          className="attendance-filter"
          value={limit}
          disabled={isLoading}
          onChange={(event) => {
            const nextLimit = Number(event.target.value);
            if (!Number.isNaN(nextLimit) && nextLimit > 0) {
              onLimitChange(nextLimit);
            }
          }}
        >
          {limits.map((size) => (
            <option key={size} value={size}>
              {size} / page
            </option>
          ))}
        </select>

        <button
          type="button"
          className="ghost-button"
          disabled={!hasPreviousPage || isLoading}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
        >
          Previous
        </button>

        <button
          type="button"
          className="ghost-button"
          disabled={!hasNextPage || isLoading}
          onClick={() => onPageChange(safePage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
