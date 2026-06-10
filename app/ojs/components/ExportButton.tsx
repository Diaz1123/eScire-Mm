'use client';

import { useState } from 'react';
import { generateDashboardHTML } from '../lib/export-html';
import {
  MOCK_JOURNAL,
  MOCK_EDITORIAL,
  MOCK_USAGE,
  MOCK_METADATA,
  MOCK_AUDIT,
  MOCK_BENCHMARK,
  MOCK_RECOMMENDATIONS,
} from '../data/mock';

export function ExportButton() {
  const [loading, setLoading] = useState(false);

  const handleExport = () => {
    setLoading(true);
    try {
      const html = generateDashboardHTML(
        MOCK_JOURNAL,
        MOCK_EDITORIAL,
        MOCK_USAGE,
        MOCK_METADATA,
        MOCK_AUDIT,
        MOCK_BENCHMARK,
        MOCK_RECOMMENDATIONS,
      );
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      const date = new Date().toISOString().slice(0, 10);
      a.href     = url;
      a.download = `EDU_dashboard_${date}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={loading}
      title="Descargar todo el panel como HTML independiente"
      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm
                 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors
                 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span className="text-base leading-none">⬇</span>
      <span>{loading ? 'Generando…' : 'Exportar panel HTML'}</span>
    </button>
  );
}
