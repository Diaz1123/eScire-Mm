import type {
  Journal,
  EditorialMetrics,
  UsageMetrics,
  MetadataMetrics,
  AuditData,
  BenchmarkData,
  Recommendation,
} from '../data/types';

// ─── SVG helpers ──────────────────────────────────────────────────────────────

function svgGauge(value: number, max: number, color: string): string {
  const pct = Math.min(value / max, 1);
  const r = 52;
  const cx = 64;
  const cy = 64;
  const stroke = 10;
  const full = Math.PI * r;
  const dash = pct * full;
  return `
  <svg width="128" height="80" viewBox="0 0 128 90">
    <path d="M12,76 A${r},${r} 0 0,1 116,76"
          fill="none" stroke="#e2e8f0" stroke-width="${stroke}" stroke-linecap="round"/>
    <path d="M12,76 A${r},${r} 0 0,1 116,76"
          fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
          stroke-dasharray="${dash} ${full}" stroke-dashoffset="0"
          transform="rotate(${180 - pct * 180} ${cx} ${cy})"/>
    <text x="${cx}" y="72" text-anchor="middle" font-size="18" font-weight="bold" fill="#0f172a">${Math.round(value)}</text>
    <text x="${cx}" y="84" text-anchor="middle" font-size="10" fill="#64748b">/ ${max}</text>
  </svg>`;
}

function svgHBar(value: number, max: number, color: string, label: string, pctLabel: string): string {
  const w = 260;
  const pct = Math.min(value / max, 1);
  const fill = Math.round(pct * w);
  return `
  <div style="margin-bottom:8px;">
    <div style="display:flex;justify-content:space-between;margin-bottom:3px;font-size:12px;">
      <span style="color:#475569;">${label}</span>
      <span style="font-weight:700;color:#0f172a;">${pctLabel}</span>
    </div>
    <div style="background:#e2e8f0;border-radius:4px;height:8px;width:${w}px;">
      <div style="background:${color};border-radius:4px;height:8px;width:${fill}px;"></div>
    </div>
  </div>`;
}

function svgBarChart(
  data: { label: string; value: number; value2?: number }[],
  color1: string,
  color2?: string,
  height = 140,
): string {
  const w = 560;
  const h = height;
  const pad = 32;
  const barW = Math.floor((w - pad * 2) / data.length);
  const maxVal = Math.max(...data.map(d => Math.max(d.value, d.value2 ?? 0)));
  const scaleY = (v: number) => h - pad - (v / maxVal) * (h - pad - 10);

  const bars = data.map((d, i) => {
    const x = pad + i * barW;
    const y1 = scaleY(d.value);
    const h1 = h - pad - y1;
    const b2 = d.value2 !== undefined
      ? `<rect x="${x + barW * 0.45}" y="${scaleY(d.value2)}" width="${barW * 0.4}" height="${h - pad - scaleY(d.value2)}" fill="${color2 ?? '#94a3b8'}" rx="2"/>`
      : '';
    const showLabel = data.length <= 14 || i % 2 === 0;
    return `
      <rect x="${x + 2}" y="${y1}" width="${barW * 0.4}" height="${h1}" fill="${color1}" rx="2"/>
      ${b2}
      ${showLabel ? `<text x="${x + barW / 2}" y="${h - 6}" text-anchor="middle" font-size="8" fill="#94a3b8">${d.label.replace(' ', '\n')}</text>` : ''}
    `;
  }).join('');

  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;">${bars}</svg>`;
}

function svgLineChart(
  series: { label: string; base: number; median: number }[],
  height = 140,
): string {
  const w = 560;
  const h = height;
  const pad = { top: 10, bottom: 28, left: 40, right: 10 };
  const iw = w - pad.left - pad.right;
  const ih = h - pad.top - pad.bottom;
  const maxVal = Math.max(...series.flatMap(d => [d.base, d.median]));
  const minVal = Math.min(...series.flatMap(d => [d.base, d.median]));
  const range = maxVal - minVal || 1;

  const px = (i: number) => pad.left + (i / (series.length - 1)) * iw;
  const py = (v: number) => pad.top + ih - ((v - minVal) / range) * ih;

  const basePath = series.map((d, i) => `${i === 0 ? 'M' : 'L'}${px(i)},${py(d.base)}`).join(' ');
  const medPath = series.map((d, i) => `${i === 0 ? 'M' : 'L'}${px(i)},${py(d.median)}`).join(' ');

  const labels = series.map((d, i) => (
    `<text x="${px(i)}" y="${h - 6}" text-anchor="middle" font-size="9" fill="#94a3b8">${d.label}</text>`
  )).join('');

  return `
  <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;">
    <path d="${basePath}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="${medPath}" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5 3" stroke-linejoin="round"/>
    ${labels}
  </svg>`;
}

// ─── Section builder ──────────────────────────────────────────────────────────

function section(title: string, icon: string, content: string): string {
  return `
  <div style="margin-bottom:40px;page-break-inside:avoid;">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;border-bottom:2px solid #e2e8f0;padding-bottom:10px;">
      <span style="font-size:18px;">${icon}</span>
      <h2 style="margin:0;font-size:17px;font-weight:800;color:#0f172a;letter-spacing:-0.3px;">${title}</h2>
    </div>
    ${content}
  </div>`;
}

function kpiGrid(cards: { label: string; value: string; sub?: string; color?: string }[]): string {
  const items = cards.map(c => `
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;">
      <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin-bottom:4px;">${c.label}</div>
      <div style="font-size:22px;font-weight:800;color:${c.color ?? '#0f172a'};">${c.value}</div>
      ${c.sub ? `<div style="font-size:11px;color:#94a3b8;margin-top:2px;">${c.sub}</div>` : ''}
    </div>`).join('');
  return `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px;">${items}</div>`;
}

function table(headers: string[], rows: (string | number)[][], caption?: string): string {
  const ths = headers.map(h => `<th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#64748b;border-bottom:1px solid #e2e8f0;">${h}</th>`).join('');
  const trs = rows.map((row, ri) => {
    const tds = row.map(c => `<td style="padding:8px 12px;font-size:12px;color:#334155;border-bottom:1px solid #f1f5f9;">${c}</td>`).join('');
    return `<tr style="background:${ri % 2 === 0 ? '#fff' : '#f8fafc'};">${tds}</tr>`;
  }).join('');
  return `
  ${caption ? `<p style="font-size:11px;color:#64748b;margin-bottom:6px;">${caption}</p>` : ''}
  <div style="overflow:hidden;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:16px;">
    <table style="width:100%;border-collapse:collapse;">
      <thead><tr style="background:#f8fafc;">${ths}</tr></thead>
      <tbody>${trs}</tbody>
    </table>
  </div>`;
}

function badge(text: string, color: string, bg: string): string {
  return `<span style="display:inline-block;padding:2px 8px;border-radius:99px;font-size:10px;font-weight:700;color:${color};background:${bg};margin-right:4px;">${text}</span>`;
}

function severityBadge(s: string): string {
  const map: Record<string, [string, string]> = {
    critical:    ['#991b1b', '#fee2e2'],
    important:   ['#92400e', '#fef3c7'],
    opportunity: ['#1e40af', '#dbeafe'],
  };
  const [c, bg] = map[s] ?? ['#374151', '#f3f4f6'];
  const labels: Record<string, string> = { critical: 'Crítico', important: 'Importante', opportunity: 'Oportunidad' };
  return badge(labels[s] ?? s, c, bg);
}

function priorityBadge(p: string): string {
  const map: Record<string, [string, string, string]> = {
    immediate:  ['Inmediato',  '#991b1b', '#fee2e2'],
    short:      ['Corto plazo','#92400e', '#fef3c7'],
    medium:     ['Mediano',    '#1e3a8a', '#dbeafe'],
    structural: ['Estructural','#4b5563', '#f3f4f6'],
  };
  const [label, c, bg] = map[p] ?? [p, '#374151', '#f3f4f6'];
  return badge(label, c, bg);
}

// ─── Main generator ───────────────────────────────────────────────────────────

export function generateDashboardHTML(
  journal: Journal,
  editorial: EditorialMetrics,
  usage: UsageMetrics,
  metadata: MetadataMetrics,
  audit: AuditData,
  benchmark: BenchmarkData,
  recommendations: Recommendation[],
): string {
  const today = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const auditPct = Math.round(audit.globalScore / audit.globalMaxScore * 100);
  const criticalCount = audit.findings.filter(f => f.severity === 'critical' && f.status !== 'resolved').length;

  // ── Editorial section ──
  const submissionBars = editorial.monthlyData.slice(-12).map(d => ({
    label: d.label.replace(' ', '\n'),
    value: d.received,
    value2: d.accepted,
  }));

  const pipeline = Object.entries(editorial.activeSubmissions);

  // ── Usage section ──
  const usageBars = usage.monthlyData.slice(-12).map(d => ({
    label: d.label,
    value: d.totalItemRequests,
  }));

  // ── Benchmark section ──
  const prodBars = benchmark.productionTrend.map(d => ({ label: String(d.year), value: d.base, value2: d.cohortMedian }));
  const citBars  = benchmark.citationTrend.map(d => ({ label: String(d.year), value: d.base, value2: d.cohortMedian }));

  const cohortRows = [...benchmark.cohort]
    .sort((a, b) => b.hIndex - a.hIndex)
    .map(j => [
      j.isBase ? `<strong>${j.shortName}</strong>` : j.shortName,
      j.country,
      j.hIndex,
      j.citedness2yr.toFixed(2),
      j.worksCount.toLocaleString(),
      j.inDoaj ? '✓' : '—',
    ]);

  const css = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
           background: #f8f9fa; color: #1e293b; font-size: 13px; line-height: 1.5; }
    .page { max-width: 960px; margin: 0 auto; padding: 32px 24px; }
    h1 { font-size: 26px; font-weight: 900; color: #0f172a; letter-spacing: -0.5px; }
    h3 { font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 10px; }
    @media print {
      body { background: #fff; }
      .no-print { display: none !important; }
      .page { padding: 16px; }
    }
  `;

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${journal.name} — Dashboard ${today}</title>
  <style>${css}</style>
</head>
<body>
<div class="page">

  <!-- ── HEADER ── -->
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:32px;padding-bottom:20px;border-bottom:3px solid #0f172a;">
    <div>
      <p style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#64748b;margin-bottom:6px;">Panel de Director Editorial</p>
      <h1>${journal.name}</h1>
      <p style="color:#475569;font-size:13px;margin-top:6px;">${journal.institution} · ISSN ${journal.issn} · ${journal.discipline}</p>
      <p style="color:#94a3b8;font-size:11px;margin-top:4px;">Generado el ${today}</p>
    </div>
    <div style="text-align:right;">
      <div style="font-size:11px;color:#64748b;margin-bottom:4px;">Score de auditoría</div>
      <div style="font-size:36px;font-weight:900;color:${auditPct >= 70 ? '#059669' : auditPct >= 50 ? '#d97706' : '#dc2626'};">${auditPct}%</div>
      <div style="font-size:11px;color:#94a3b8;">${audit.globalScore} / ${audit.globalMaxScore} pts</div>
    </div>
  </div>

  <!-- ── ALERTAS ── -->
  ${criticalCount > 0 ? `
  <div style="background:#fee2e2;border:1px solid #fca5a5;border-radius:10px;padding:14px 18px;margin-bottom:28px;display:flex;align-items:center;gap:12px;">
    <span style="font-size:20px;">🚨</span>
    <div>
      <strong style="color:#991b1b;">${criticalCount} hallazgo${criticalCount > 1 ? 's' : ''} crítico${criticalCount > 1 ? 's' : ''} sin resolver</strong>
      <span style="color:#b91c1c;font-size:12px;margin-left:8px;">Requieren atención inmediata para mejorar la visibilidad de la revista.</span>
    </div>
  </div>` : ''}

  <!-- ── PANEL EJECUTIVO ── -->
  ${section('Panel Ejecutivo', '🏠', `
    ${kpiGrid([
      { label: 'H-index', value: String(journal.hIndex), sub: 'Acumulado histórico', color: '#2563eb' },
      { label: 'Citedness 2Y', value: String(journal.citedness2yr), sub: 'Citas por artículo', color: '#7c3aed' },
      { label: 'Artículos totales', value: journal.worksCount.toLocaleString(), sub: `Desde ${journal.launchedYear}` },
      { label: 'Score auditoría', value: `${auditPct}%`, sub: `${audit.globalScore}/${audit.globalMaxScore} pts`, color: auditPct >= 70 ? '#059669' : '#d97706' },
      { label: 'Tasa aceptación', value: `${editorial.acceptanceRate}%`, sub: 'Del total recibido' },
      { label: 'Días hasta publicar', value: String(editorial.daysToPublicationMedian), sub: 'Mediana en días' },
      { label: 'Descargas 12m', value: usage.totalRequestsLast12m.toLocaleString(), sub: 'Total Item Requests' },
      { label: 'Cobertura DOI', value: `${metadata.doiCoverage}%`, sub: 'Artículos con DOI', color: metadata.doiCoverage >= 90 ? '#059669' : '#d97706' },
    ])}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
      <div>
        <h3>Posición en cohorte OpenAlex</h3>
        ${benchmark.percentiles.map(p => svgHBar(p.percentile, 100, p.percentile >= 60 ? '#2563eb' : p.percentile >= 40 ? '#f59e0b' : '#ef4444', p.label, `P${p.percentile}`)).join('')}
      </div>
      <div>
        <h3>Score por módulo de auditoría</h3>
        ${audit.modules.map(m => svgHBar(m.score, m.maxScore, '#2563eb', m.name, `${Math.round(m.score / m.maxScore * 100)}%`)).join('')}
      </div>
    </div>
  `)}

  <!-- ── SALUD EDITORIAL ── -->
  ${section('Salud Operativa Editorial', '📋', `
    ${kpiGrid([
      { label: 'Tasa de aceptación', value: `${editorial.acceptanceRate}%`, color: '#059669' },
      { label: 'Rechazo en desk', value: `${editorial.deskRejectionRate}%`, color: '#ef4444' },
      { label: 'Días hasta decisión desk', value: `${editorial.daysToDeskDecisionMedian}`, sub: 'Mediana en días' },
      { label: 'Días hasta decisión final', value: `${editorial.daysToFinalDecisionMedian}`, sub: 'Mediana en días' },
      { label: 'Días hasta publicación', value: `${editorial.daysToPublicationMedian}`, sub: 'Mediana en días' },
      { label: 'Cobertura revisores', value: `${editorial.reviewerCoverageRate}%`, sub: 'Rondas con ≥2 revisores', color: editorial.reviewerCoverageRate >= 80 ? '#059669' : '#d97706' },
      { label: 'Envíos activos', value: String(Object.values(editorial.activeSubmissions).reduce((a, b) => a + b, 0)), sub: 'En proceso ahora' },
      { label: 'En producción', value: String(editorial.activeSubmissions['production']), sub: 'Próximos a publicar' },
    ])}
    <h3>Envíos mensuales — últimos 12 meses (azul: recibidos, gris: aceptados)</h3>
    ${svgBarChart(submissionBars, '#2563eb', '#94a3b8', 150)}
    <div style="margin-top:16px;">
      <h3>Pipeline editorial activo</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        ${pipeline.map(([stage, count]) => `
          <div style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:8px;padding:10px 16px;text-align:center;min-width:90px;">
            <div style="font-size:20px;font-weight:800;color:#0f172a;">${count}</div>
            <div style="font-size:10px;color:#64748b;margin-top:2px;">${stage}</div>
          </div>`).join('')}
      </div>
    </div>
  `)}

  <!-- ── USO E IMPACTO ── -->
  ${section('Uso e Impacto Interno', '📊', `
    ${kpiGrid([
      { label: 'Total Requests 12m', value: usage.totalRequestsLast12m.toLocaleString(), sub: 'Descargas COUNTER R5', color: '#2563eb' },
      { label: 'Total Investigations 12m', value: usage.totalInvestigationsLast12m.toLocaleString(), sub: 'Vistas COUNTER R5' },
      { label: 'Promedio mensual', value: usage.avgMonthlyRequests.toLocaleString(), sub: 'Requests/mes' },
      { label: 'Mes pico', value: usage.peakRequests.toLocaleString(), sub: usage.peakMonth },
    ])}
    <h3>Descargas mensuales — últimos 12 meses</h3>
    ${svgBarChart(usageBars, '#2563eb', undefined, 140)}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:16px;">
      <div>
        <h3>Distribución geográfica</h3>
        ${usage.geographic.map(g => svgHBar(g.percent, 100, '#2563eb', `${g.flag} ${g.country}`, `${g.percent}%`)).join('')}
      </div>
      <div>
        ${table(
          ['#', 'Artículo', 'Año', 'Descargas'],
          usage.topArticles.slice(0, 8).map(a => [
            a.rank,
            a.title.length > 55 ? a.title.slice(0, 55) + '…' : a.title,
            a.year,
            a.totalRequests.toLocaleString(),
          ]),
          'Top artículos por descargas'
        )}
      </div>
    </div>
  `)}

  <!-- ── METADATOS ── -->
  ${section('Metadatos e Interoperabilidad', '🔗', `
    ${kpiGrid([
      { label: 'Cobertura DOI', value: `${metadata.doiCoverage}%`, sub: `Post-2018: ${metadata.doiCoveragePost2018}%`, color: metadata.doiCoverage >= 90 ? '#059669' : '#d97706' },
      { label: 'Adopción ORCID', value: `${metadata.orcidAdoption}%`, sub: 'Autores con ORCID', color: metadata.orcidAdoption >= 50 ? '#059669' : '#d97706' },
      { label: 'Cobertura ROR', value: `${metadata.rorCoverage}%`, sub: 'Afiliaciones con ROR', color: metadata.rorCoverage >= 50 ? '#059669' : '#d97706' },
      { label: 'Indexación OpenAlex', value: `${metadata.openAlexIndexation}%`, sub: 'DOIs resueltos en OA', color: metadata.openAlexIndexation >= 80 ? '#059669' : '#d97706' },
      { label: 'Completitud abstract', value: `${metadata.abstractCompleteness}%`, color: '#059669' },
      { label: 'Completitud keywords', value: `${metadata.keywordsCompleteness}%`, color: '#059669' },
      { label: 'Licencia CC', value: `${metadata.licenseCC}%`, sub: 'Artículos con licencia CC', color: metadata.licenseCC >= 90 ? '#059669' : '#d97706' },
      { label: 'Idioma principal', value: metadata.languageDistribution[0]?.language ?? '—', sub: `${metadata.languageDistribution[0]?.percent ?? 0}% de artículos` },
    ])}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
      <div>
        <h3>Cobertura de metadatos clave</h3>
        ${[
          ['DOI', metadata.doiCoverage],
          ['ORCID autores', metadata.orcidAdoption],
          ['ROR afiliaciones', metadata.rorCoverage],
          ['Abstracts', metadata.abstractCompleteness],
          ['Keywords', metadata.keywordsCompleteness],
          ['Licencia CC', metadata.licenseCC],
          ['Indexado en OpenAlex', metadata.openAlexIndexation],
        ].map(([l, v]) => svgHBar(Number(v), 100, Number(v) >= 80 ? '#059669' : Number(v) >= 50 ? '#f59e0b' : '#ef4444', String(l), `${v}%`)).join('')}
      </div>
      <div>
        ${table(
          ['Artículo', 'Año', 'Vol.', 'Núm.'],
          metadata.missingDoi.map(a => [
            a.title.length > 52 ? a.title.slice(0, 52) + '…' : a.title,
            a.year, a.volume, a.issue,
          ]),
          'Artículos publicados sin DOI registrado'
        )}
      </div>
    </div>
  `)}

  <!-- ── AUDITORÍA WEB ── -->
  ${section('Auditoría Web y Visibilidad IA', '🔍', `
    <div style="display:flex;gap:24px;align-items:flex-start;margin-bottom:20px;">
      <div style="text-align:center;">
        ${svgGauge(audit.globalScore, audit.globalMaxScore, auditPct >= 70 ? '#059669' : auditPct >= 50 ? '#d97706' : '#ef4444')}
        <div style="font-size:11px;color:#64748b;">Score global</div>
        <div style="font-size:11px;color:#94a3b8;">${audit.auditDate} · ${audit.auditor}</div>
      </div>
      <div style="flex:1;">
        <h3 style="margin-bottom:12px;">Score por módulo</h3>
        ${audit.modules.map(m => {
          const pct = Math.round(m.score / m.maxScore * 100);
          const color = pct >= 70 ? '#059669' : pct >= 50 ? '#d97706' : '#ef4444';
          return svgHBar(m.score, m.maxScore, color, `${m.code} · ${m.name}`, `${pct}% (${m.score}/${m.maxScore})`);
        }).join('')}
      </div>
    </div>
    <h3>Hallazgos (${audit.findings.length} total)</h3>
    ${table(
      ['Cód.', 'Módulo', 'Severidad', 'Estado', 'Hallazgo'],
      audit.findings.map(f => [
        f.id,
        f.moduleCode,
        severityBadge(f.severity),
        f.status === 'open' ? badge('Abierto', '#374151', '#f3f4f6')
          : f.status === 'in-progress' ? badge('En curso', '#1e40af', '#dbeafe')
          : badge('Resuelto', '#065f46', '#d1fae5'),
        f.title,
      ]),
    )}
    <h3 style="margin-top:16px;">Evidencia de hallazgos críticos</h3>
    ${audit.findings
      .filter(f => f.severity === 'critical')
      .map(f => `
      <div style="background:#fff;border:1px solid #fca5a5;border-left:4px solid #ef4444;border-radius:6px;padding:12px 14px;margin-bottom:10px;">
        <div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:4px;">${f.id} · ${f.title}</div>
        <p style="color:#475569;font-size:12px;margin-bottom:6px;">${f.description}</p>
        <p style="color:#059669;font-size:12px;"><strong>Recomendación:</strong> ${f.recommendation}</p>
        <p style="color:#64748b;font-size:11px;margin-top:4px;">Esfuerzo estimado: <strong>${f.effort}</strong></p>
      </div>`).join('')}
  `)}

  <!-- ── BENCHMARK OPENALEX ── -->
  ${section('Benchmark Comparativo OpenAlex', '📈', `
    ${kpiGrid(benchmark.percentiles.map(p => ({
      label: p.label,
      value: `P${p.percentile}`,
      sub: `EDU: ${p.value} · Mediana: ${p.cohortMedian}`,
      color: p.percentile >= 60 ? '#059669' : p.percentile >= 40 ? '#d97706' : '#ef4444',
    })))}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:16px;">
      <div>
        <h3>Producción anual (azul: EDU, gris: mediana cohorte)</h3>
        ${svgBarChart(prodBars, '#2563eb', '#94a3b8', 150)}
      </div>
      <div>
        <h3>Citas anuales (azul: EDU, gris: mediana cohorte)</h3>
        ${svgBarChart(citBars, '#7c3aed', '#94a3b8', 150)}
      </div>
    </div>
    ${table(
      ['Revista', 'País', 'H-index', 'Cit. 2Y', 'Artículos', 'DOAJ'],
      cohortRows,
      `Cohorte de ${benchmark.cohort.length} revistas comparables · EDU en negrita`
    )}
  `)}

  <!-- ── RECOMENDACIONES ── -->
  ${section('Recomendaciones Estratégicas', '💡', `
    ${kpiGrid([
      { label: 'Inmediatas', value: String(recommendations.filter(r => r.priority === 'immediate').length), color: '#dc2626' },
      { label: 'Corto plazo', value: String(recommendations.filter(r => r.priority === 'short').length), color: '#d97706' },
      { label: 'Mediano plazo', value: String(recommendations.filter(r => r.priority === 'medium').length), color: '#2563eb' },
      { label: 'Estructurales', value: String(recommendations.filter(r => r.priority === 'structural').length), color: '#475569' },
    ])}
    ${recommendations.map(r => `
    <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px;margin-bottom:12px;page-break-inside:avoid;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
        ${priorityBadge(r.priority)}
        ${badge(r.category, '#1e40af', '#eff6ff')}
        <span style="font-weight:700;font-size:13px;color:#0f172a;">${r.id} · ${r.title}</span>
      </div>
      <p style="color:#475569;font-size:12px;margin-bottom:8px;">${r.rationale}</p>
      <ol style="margin-left:16px;color:#334155;font-size:12px;line-height:1.8;">
        ${r.actions.map(a => `<li>${a}</li>`).join('')}
      </ol>
      <div style="margin-top:8px;display:flex;gap:16px;font-size:11px;color:#64748b;">
        <span>⏱ ${r.timeframe}</span>
        <span>🔧 Esfuerzo: ${r.effort}</span>
        ${r.expectedImpact ? `<span>🎯 ${r.expectedImpact}</span>` : ''}
      </div>
    </div>`).join('')}
  `)}

  <!-- ── FOOTER ── -->
  <div style="margin-top:40px;padding-top:16px;border-top:1px solid #e2e8f0;text-align:center;color:#94a3b8;font-size:11px;">
    ${journal.name} · ${journal.institution} · Generado el ${today} · Dashboard EDU por eScire
  </div>

</div>
</body>
</html>`;
}
