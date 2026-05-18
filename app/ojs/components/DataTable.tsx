'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

type SortDir = 'asc' | 'desc' | null;

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  striped?: boolean;
}

function getValue<T>(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyMessage = 'Sin datos disponibles',
  striped = true,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : d === 'desc' ? null : 'asc'));
      if (sortDir === 'desc') setSortKey(null);
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = [...data].sort((a, b) => {
    if (!sortKey || !sortDir) return 0;
    const av = getValue(a, sortKey);
    const bv = getValue(b, sortKey);
    const cmp =
      typeof av === 'number' && typeof bv === 'number'
        ? av - bv
        : String(av ?? '').localeCompare(String(bv ?? ''), 'es');
    return sortDir === 'asc' ? cmp : -cmp;
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            {columns.map((col) => {
              const key = String(col.key);
              const isSorted = sortKey === key;
              const SortIcon = isSorted
                ? sortDir === 'asc'
                  ? ChevronUp
                  : ChevronDown
                : ChevronsUpDown;

              return (
                <th
                  key={key}
                  style={col.width ? { width: col.width } : undefined}
                  className={[
                    'px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide',
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                    col.sortable !== false ? 'cursor-pointer select-none hover:text-slate-700' : '',
                  ].join(' ')}
                  onClick={() => col.sortable !== false && handleSort(key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable !== false && (
                      <SortIcon size={12} className={isSorted ? 'text-blue-600' : 'text-slate-300'} />
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-8 text-center text-slate-400 text-sm">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sorted.map((row, idx) => (
              <tr
                key={rowKey(row)}
                className={[
                  'border-b border-slate-100 hover:bg-slate-50 transition-colors',
                  striped && idx % 2 === 0 ? '' : 'bg-slate-50/50',
                ].join(' ')}
              >
                {columns.map((col) => {
                  const key = String(col.key);
                  const cell = col.render ? col.render(row) : String(getValue(row, key) ?? '—');
                  return (
                    <td
                      key={key}
                      className={[
                        'px-3 py-2.5 text-slate-700',
                        col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                      ].join(' ')}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
