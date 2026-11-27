import * as React from "react";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { EmptyState } from "./empty-state";
import { Input } from "./input";
import { Search } from "./search";
import { Select } from "./select";

export function TableCard({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`ui-table-card ${className}`.trim()} {...props} />;
}

export function TableBulkBar({ className = "", children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`ui-table-bulk ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export type TableVariant = "default" | "bordered" | "plain";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: TableVariant;
}

export function Table({ size = "md", variant = "default", className = "", children, ...props }: TableProps) {
  return (
    <div className="ui-table-wrap" data-size={size} data-variant={variant}>
      <table className={`ui-table ${className}`.trim()} {...props}>
        {children}
      </table>
    </div>
  );
}

export function getPaginationRange(currentPage: number, totalPages: number): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, "...", totalPages - 1, totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}

export function getMobilePaginationRange(currentPage: number, totalPages: number): Array<number | "..."> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 2) {
    return [1, 2, "...", totalPages];
  }
  if (currentPage >= totalPages - 1) {
    return [1, "...", totalPages - 1, totalPages];
  }
  return [1, "...", currentPage, "...", totalPages];
}

export interface TablePaginationProps {
  page: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export function TablePagination({
  page,
  totalItems,
  pageSize,
  pageSizeOptions = [5, 10, 25, 50],
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);
  const range = getPaginationRange(safePage, totalPages);
  const mobileRange = getMobilePaginationRange(safePage, totalPages);

  return (
    <div className="ui-table-footer">
      <div className="ui-table-limit">
        <span>Tampilkan</span>
        {onPageSizeChange ? (
          <div style={{ width: "5rem" }}>
            <Select
              size="sm"
              value={String(pageSize)}
              onValueChange={(v) => onPageSizeChange(Number(v))}
              options={pageSizeOptions.map((opt) => ({ value: String(opt), label: String(opt) }))}
            />
          </div>
        ) : (
          <strong>{pageSize}</strong>
        )}
        <span>
          {start}–{end} dari {totalItems}
        </span>
      </div>

      <nav className="ui-pagination" aria-label="Pagination">
        <span className="ui-page-edge">
          <Button
            variant="outline"
            size="sm"
            iconOnly
            aria-label="First page"
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
            </svg>
          </Button>
        </span>

        <Button
          variant="outline"
          size="sm"
          aria-label="Previous page"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span className="ui-page-label">Prev</span>
        </Button>

        <div className="ui-page-numbers-desktop">
          {range.map((item, idx) =>
            item === "..." ? (
              <span key={`e-${idx}`} className="ui-page-ellipsis">
                ...
              </span>
            ) : (
              <Button
                key={item}
                variant={item === safePage ? "solid" : "outline"}
                size="sm"
                aria-current={item === safePage ? "page" : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </Button>
            )
          )}
        </div>

        <div className="ui-page-numbers-mobile">
          {mobileRange.map((item, idx) =>
            item === "..." ? (
              <span key={`me-${idx}`} className="ui-page-ellipsis">
                ...
              </span>
            ) : (
              <Button
                key={`m-${item}`}
                variant={item === safePage ? "solid" : "outline"}
                size="sm"
                aria-current={item === safePage ? "page" : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </Button>
            )
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          aria-label="Next page"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          <span className="ui-page-label">Next</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </Button>

        <span className="ui-page-edge">
          <Button
            variant="outline"
            size="sm"
            iconOnly
            aria-label="Last page"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
            </svg>
          </Button>
        </span>
      </nav>
    </div>
  );
}

export interface DataTableColumn<T> {
  data: keyof T & string;
  name?: string;
  label: string;
  orderable?: boolean;
  searchable?: boolean;
  filterType?: "text" | "select";
  filterOptions?: { value: string; label: string }[];
  align?: "left" | "right" | "center";
  render?: (row: T) => React.ReactNode;
}

export interface YajraRequest {
  draw: number;
  start: number;
  length: number;
  search: { value: string; regex: boolean };
  order: { column: number; dir: "asc" | "desc" }[];
  columns: {
    data: string;
    name: string;
    searchable: boolean;
    orderable: boolean;
    search: { value: string; regex: boolean };
  }[];
}

export interface YajraResponse<T> {
  draw?: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: T[];
}

export interface DataTableProps<T extends { id: string | number }> {
  columns: DataTableColumn<T>[];
  data?: T[];
  ajaxUrl?: string;
  fetchData?: (params: YajraRequest, signal: AbortSignal) => Promise<YajraResponse<T>>;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: TableVariant;
  searchable?: boolean;
  searchPlaceholder?: string;
  selectable?: boolean;
  selectedIds?: Array<string | number>;
  onSelectedIdsChange?: (ids: Array<string | number>) => void;
  bulkActions?: React.ReactNode;
  renderActions?: (row: T) => React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActions?: React.ReactNode;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  className?: string;
}

function buildYajraQuery(params: YajraRequest): string {
  const qs = new URLSearchParams();
  qs.set("draw", String(params.draw));
  qs.set("start", String(params.start));
  qs.set("length", String(params.length));
  qs.set("search[value]", params.search.value);
  qs.set("search[regex]", "false");
  params.order.forEach((o, i) => {
    qs.set(`order[${i}][column]`, String(o.column));
    qs.set(`order[${i}][dir]`, o.dir);
  });
  params.columns.forEach((c, i) => {
    qs.set(`columns[${i}][data]`, c.data);
    qs.set(`columns[${i}][name]`, c.name);
    qs.set(`columns[${i}][searchable]`, String(c.searchable));
    qs.set(`columns[${i}][orderable]`, String(c.orderable));
    qs.set(`columns[${i}][search][value]`, c.search.value);
    qs.set(`columns[${i}][search][regex]`, "false");
  });
  return qs.toString();
}

export function DataTable<T extends { id: string | number }>({
  columns,
  data = [],
  ajaxUrl,
  fetchData,
  size = "md",
  variant = "default",
  searchable = true,
  searchPlaceholder = "Cari data...",
  selectable = false,
  selectedIds: controlledSelected,
  onSelectedIdsChange,
  bulkActions,
  renderActions,
  emptyTitle = "Tidak ada data",
  emptyDescription = "Coba ubah kata kunci atau filter pencarian.",
  emptyActions,
  initialPageSize = 5,
  pageSizeOptions = [5, 10, 25, 50],
  className = "",
}: DataTableProps<T>) {
  const isServer = Boolean(ajaxUrl || fetchData);
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [columnFilters, setColumnFilters] = React.useState<Record<string, string>>({});
  const [sortCol, setSortCol] = React.useState<number | null>(null);
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(initialPageSize);
  const [internalSelected, setInternalSelected] = React.useState<Array<string | number>>([]);
  const [serverRows, setServerRows] = React.useState<T[]>([]);
  const [recordsTotal, setRecordsTotal] = React.useState(0);
  const [recordsFiltered, setRecordsFiltered] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const drawRef = React.useRef(0);

  const selectedIds = controlledSelected ?? internalSelected;
  const setSelectedIds = onSelectedIdsChange ?? setInternalSelected;

  const hasColumnFilters = columns.some((c) => Boolean(c.filterType));

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [search]);

  React.useEffect(() => {
    if (!isServer) return;
    const ctrl = new AbortController();
    const draw = ++drawRef.current;
    const payload: YajraRequest = {
      draw,
      start: (page - 1) * pageSize,
      length: pageSize,
      search: { value: debouncedSearch, regex: false },
      order: sortCol !== null ? [{ column: sortCol, dir: sortDir }] : [],
      columns: columns.map((c) => ({
        data: c.data,
        name: c.name ?? c.data,
        searchable: c.searchable ?? true,
        orderable: c.orderable ?? true,
        search: { value: columnFilters[c.data] ?? "", regex: false },
      })),
    };

    setLoading(true);
    const run = async () => {
      try {
        let res: YajraResponse<T>;
        if (fetchData) {
          res = await fetchData(payload, ctrl.signal);
        } else {
          const sep = ajaxUrl!.includes("?") ? "&" : "?";
          const r = await fetch(`${ajaxUrl}${sep}${buildYajraQuery(payload)}`, {
            signal: ctrl.signal,
            headers: { Accept: "application/json" },
          });
          res = (await r.json()) as YajraResponse<T>;
        }
        if (res.draw !== undefined && res.draw < drawRef.current) return;
        setServerRows(res.data);
        setRecordsTotal(res.recordsTotal);
        setRecordsFiltered(res.recordsFiltered);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setServerRows([]);
        }
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    };
    run();
    return () => ctrl.abort();
  }, [isServer, ajaxUrl, fetchData, page, pageSize, debouncedSearch, sortCol, sortDir, columnFilters, columns]);

  const clientProcessed = React.useMemo(() => {
    if (isServer) return { rows: serverRows, total: recordsTotal, filtered: recordsFiltered };
    const q = debouncedSearch.trim().toLowerCase();
    const filteredRows = data.filter((row) => {
      if (q) {
        const matchGlobal = columns.some((c) => {
          if (c.searchable === false) return false;
          return String(row[c.data] ?? "").toLowerCase().includes(q);
        });
        if (!matchGlobal) return false;
      }
      for (const c of columns) {
        const fv = (columnFilters[c.data] ?? "").trim().toLowerCase();
        if (fv) {
          const cell = String(row[c.data] ?? "").toLowerCase();
          if (c.filterType === "select" ? cell !== fv : !cell.includes(fv)) return false;
        }
      }
      return true;
    });

    const sortedRows =
      sortCol !== null && columns[sortCol]
        ? [...filteredRows].sort((a, b) => {
            const key = columns[sortCol].data;
            const cmp = String(a[key] ?? "").localeCompare(String(b[key] ?? ""), undefined, {
              numeric: true,
              sensitivity: "base",
            });
            return sortDir === "asc" ? cmp : -cmp;
          })
        : filteredRows;

    const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * pageSize;
    return {
      rows: sortedRows.slice(startIdx, startIdx + pageSize),
      total: data.length,
      filtered: sortedRows.length,
    };
  }, [isServer, serverRows, recordsTotal, recordsFiltered, data, columns, debouncedSearch, columnFilters, sortCol, sortDir, page, pageSize]);

  const visibleRows = clientProcessed.rows;
  const allVisibleSelected =
    visibleRows.length > 0 && visibleRows.every((r) => selectedIds.includes(r.id));
  const someVisibleSelected =
    visibleRows.some((r) => selectedIds.includes(r.id)) && !allVisibleSelected;
  const colSpan = columns.length + (selectable ? 1 : 0) + (renderActions ? 1 : 0);

  const toggleSort = (idx: number) => {
    if (columns[idx]?.orderable === false) return;
    setPage(1);
    if (sortCol === idx) {
      if (sortDir === "asc") setSortDir("desc");
      else {
        setSortCol(null);
        setSortDir("asc");
      }
    } else {
      setSortCol(idx);
      setSortDir("asc");
    }
  };

  return (
    <TableCard className={className} data-variant={variant}>
      {selectable && selectedIds.length > 0 && bulkActions ? (
        <TableBulkBar>
          <span>{selectedIds.length} baris dipilih</span>
          <div className="ui-table-bulk-actions">{bulkActions}</div>
        </TableBulkBar>
      ) : null}

      {searchable ? (
        <div className="ui-table-toolbar">
          <div className="ui-table-search">
            <Search
              size="sm"
              value={search}
              onChange={setSearch}
              placeholder={searchPlaceholder}
            />
          </div>
          <span className="ui-table-info">
            {clientProcessed.filtered === clientProcessed.total
              ? `Total ${clientProcessed.total} entri`
              : `${clientProcessed.filtered} cocok dari ${clientProcessed.total} entri`}
          </span>
        </div>
      ) : null}

      {loading ? <div className="ui-table-loading">Memuat data...</div> : null}

      <Table size={size} variant={variant}>
        <thead>
          <tr>
            {selectable ? (
              <th style={{ width: "2.5rem" }}>
                <Checkbox
                  size="sm"
                  checked={allVisibleSelected}
                  indeterminate={someVisibleSelected}
                  aria-label="Select all visible rows"
                  onChange={() => {
                    if (allVisibleSelected) {
                      const visSet = new Set(visibleRows.map((r) => r.id));
                      setSelectedIds(selectedIds.filter((id) => !visSet.has(id)));
                    } else {
                      const merged = new Set([...selectedIds, ...visibleRows.map((r) => r.id)]);
                      setSelectedIds(Array.from(merged));
                    }
                  }}
                />
              </th>
            ) : null}
            {columns.map((col, idx) => {
              const isOrderable = col.orderable !== false;
              const isSorted = sortCol === idx;
              return (
                <th
                  key={col.data}
                  style={col.align ? { textAlign: col.align } : undefined}
                >
                  {isOrderable ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      className="ui-table-sort-btn"
                      onClick={() => toggleSort(idx)}
                      aria-label={`Sort ${col.label}`}
                    >
                      <span>{col.label}</span>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        {isSorted ? (
                          sortDir === "asc" ? (
                            <path d="m18 15-6-6-6 6" />
                          ) : (
                            <path d="m6 9 6 6 6-6" />
                          )
                        ) : (
                          <>
                            <path d="m7 15 5 5 5-5" />
                            <path d="m7 9 5-5 5 5" />
                          </>
                        )}
                      </svg>
                    </Button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
            {renderActions ? <th style={{ textAlign: "right" }}>Aksi</th> : null}
          </tr>
          {hasColumnFilters ? (
            <tr className="ui-table-filter-row">
              {selectable ? <th /> : null}
              {columns.map((col) => (
                <th key={`filter-${col.data}`}>
                  {col.filterType === "select" ? (
                    <Select
                      size="sm"
                      value={columnFilters[col.data] || "__all__"}
                      onValueChange={(v) => {
                        setPage(1);
                        setColumnFilters((prev) => ({
                          ...prev,
                          [col.data]: v === "__all__" ? "" : v,
                        }));
                      }}
                      options={[
                        { value: "__all__", label: "Semua" },
                        ...(col.filterOptions ?? []),
                      ]}
                    />
                  ) : col.filterType === "text" ? (
                    <Input
                      size="sm"
                      required={false}
                      aria-label={`Filter ${col.label}`}
                      placeholder={`Filter ${col.label}...`}
                      value={columnFilters[col.data] ?? ""}
                      onChange={(e) => {
                        setPage(1);
                        setColumnFilters((prev) => ({ ...prev, [col.data]: e.target.value }));
                      }}
                    />
                  ) : null}
                </th>
              ))}
              {renderActions ? <th /> : null}
            </tr>
          ) : null}
        </thead>
        <tbody>
          {visibleRows.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="ui-table-empty">
                <EmptyState
                  title={emptyTitle}
                  description={emptyDescription}
                  actions={emptyActions}
                />
              </td>
            </tr>
          ) : (
            visibleRows.map((row) => {
              const checked = selectedIds.includes(row.id);
              return (
                <tr key={row.id} data-selected={checked || undefined}>
                  {selectable ? (
                    <td>
                      <Checkbox
                        size="sm"
                        checked={checked}
                        aria-label={`Select row ${row.id}`}
                        onChange={() =>
                          setSelectedIds(
                            checked ? selectedIds.filter((id) => id !== row.id) : [...selectedIds, row.id]
                          )
                        }
                      />
                    </td>
                  ) : null}
                  {columns.map((col) => (
                    <td
                      key={col.data}
                      style={col.align ? { textAlign: col.align } : undefined}
                    >
                      {col.render ? col.render(row) : String(row[col.data] ?? "")}
                    </td>
                  ))}
                  {renderActions ? (
                    <td style={{ textAlign: "right" }}>
                      <div className="ui-table-row-actions">{renderActions(row)}</div>
                    </td>
                  ) : null}
                </tr>
              );
            })
          )}
        </tbody>
      </Table>

      <TablePagination
        page={page}
        totalItems={clientProcessed.filtered}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
      />
    </TableCard>
  );
}
