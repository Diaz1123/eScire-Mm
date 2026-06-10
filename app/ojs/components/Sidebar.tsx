'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExportButton } from './ExportButton';

const NAV_ITEMS = [
  { href: '/ojs/upload',          icon: '⬆',  label: 'Cargar insumos' },
  { href: '/ojs/dashboard',       icon: '🏠',  label: 'Panel ejecutivo' },
  { href: '/ojs/editorial',       icon: '📋',  label: 'Salud editorial' },
  { href: '/ojs/usage',           icon: '📊',  label: 'Uso e impacto' },
  { href: '/ojs/metadata',        icon: '🔗',  label: 'Metadatos' },
  { href: '/ojs/audit',           icon: '🔍',  label: 'Auditoría web' },
  { href: '/ojs/benchmark',       icon: '📈',  label: 'Benchmark OpenAlex' },
  { href: '/ojs/recommendations', icon: '💡',  label: 'Recomendaciones' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-slate-900 flex flex-col">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-slate-700">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
            OJS
          </div>
          <span className="text-white font-semibold text-sm">Director Dashboard</span>
        </div>
        <p className="text-slate-400 text-xs leading-tight mt-2">EDU · ISSN 2448-6515</p>
        <p className="text-slate-500 text-xs">El Colegio de México</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-blue-600 text-white font-medium'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white',
              ].join(' ')}
            >
              <span className="text-base leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Export */}
      <div className="px-3 pb-3 border-t border-slate-700 pt-3">
        <ExportButton />
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-slate-700">
        <p className="text-slate-500 text-xs">dPyx by eScire</p>
        <p className="text-slate-600 text-xs mt-0.5">Auditoría 10 Abr 2026</p>
      </div>
    </aside>
  );
}
