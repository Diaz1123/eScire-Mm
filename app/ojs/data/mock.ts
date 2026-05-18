// ============================================================
// OJS Journal Director Dashboard - Realistic Mock Data
// Journal: Estudios Demográficos y Urbanos
// ISSN: 2448-6515 (e) | 0186-7210 (p) | El Colegio de México
// ============================================================

import type {
  Journal,
  EditorialMetrics,
  UsageMetrics,
  MetadataMetrics,
  AuditData,
  BenchmarkData,
  Recommendation,
} from './types';

// ---- Base Journal ----

export const MOCK_JOURNAL: Journal = {
  id: 'edu-colmex',
  name: 'Estudios Demográficos y Urbanos',
  issn: '2448-6515',
  eissn: '0186-7210',
  country: 'México',
  institution: 'El Colegio de México',
  openAccess: true,
  inDoaj: true,
  worksCount: 1148,
  hIndex: 22,
  citedness2yr: 0.95,
  launchedYear: 1986,
  discipline: 'Demografía y Estudios Urbanos',
  language: ['Español', 'Inglés'],
  openAlexId: 'S4210169720',
};

// ---- Editorial Health ----

const buildMonthlySubmissions = () => {
  const months = [
    { m: '2023-01', l: 'Ene 23', r: 11, a: 3, rej: 5, w: 3 },
    { m: '2023-02', l: 'Feb 23', r: 8,  a: 2, rej: 4, w: 2 },
    { m: '2023-03', l: 'Mar 23', r: 13, a: 4, rej: 6, w: 3 },
    { m: '2023-04', l: 'Abr 23', r: 10, a: 3, rej: 5, w: 2 },
    { m: '2023-05', l: 'May 23', r: 16, a: 5, rej: 8, w: 3 },
    { m: '2023-06', l: 'Jun 23', r: 20, a: 6, rej: 10, w: 4 },
    { m: '2023-07', l: 'Jul 23', r: 7,  a: 2, rej: 3, w: 2 },
    { m: '2023-08', l: 'Ago 23', r: 9,  a: 3, rej: 4, w: 2 },
    { m: '2023-09', l: 'Sep 23', r: 15, a: 5, rej: 7, w: 3 },
    { m: '2023-10', l: 'Oct 23', r: 19, a: 6, rej: 9, w: 4 },
    { m: '2023-11', l: 'Nov 23', r: 14, a: 4, rej: 7, w: 3 },
    { m: '2023-12', l: 'Dic 23', r: 8,  a: 2, rej: 4, w: 2 },
    { m: '2024-01', l: 'Ene 24', r: 12, a: 4, rej: 5, w: 3 },
    { m: '2024-02', l: 'Feb 24', r: 10, a: 3, rej: 5, w: 2 },
    { m: '2024-03', l: 'Mar 24', r: 15, a: 5, rej: 7, w: 3 },
    { m: '2024-04', l: 'Abr 24', r: 13, a: 4, rej: 6, w: 3 },
    { m: '2024-05', l: 'May 24', r: 20, a: 6, rej: 10, w: 4 },
    { m: '2024-06', l: 'Jun 24', r: 24, a: 7, rej: 12, w: 5 },
    { m: '2024-07', l: 'Jul 24', r: 9,  a: 3, rej: 4, w: 2 },
    { m: '2024-08', l: 'Ago 24', r: 11, a: 3, rej: 5, w: 3 },
    { m: '2024-09', l: 'Sep 24', r: 18, a: 5, rej: 9, w: 4 },
    { m: '2024-10', l: 'Oct 24', r: 22, a: 7, rej: 11, w: 4 },
    { m: '2024-11', l: 'Nov 24', r: 16, a: 5, rej: 8, w: 3 },
    { m: '2024-12', l: 'Dic 24', r: 10, a: 3, rej: 5, w: 2 },
    { m: '2025-01', l: 'Ene 25', r: 13, a: 4, rej: 6, w: 3 },
    { m: '2025-02', l: 'Feb 25', r: 15, a: 5, rej: 7, w: 3 },
    { m: '2025-03', l: 'Mar 25', r: 19, a: 6, rej: 9, w: 4 },
    { m: '2025-04', l: 'Abr 25', r: 17, a: 5, rej: 8, w: 4 },
  ];
  return months.map(d => ({
    month: d.m,
    label: d.l,
    received: d.r,
    accepted: d.a,
    rejected: d.rej,
    withdrawn: d.w,
  }));
};

export const MOCK_EDITORIAL: EditorialMetrics = {
  acceptanceRate: 31,
  deskRejectionRate: 28,
  daysToDeskDecisionMedian: 14,
  daysToFinalDecisionMedian: 72,
  daysToPublicationMedian: 124,
  reviewerCoverageRate: 80,
  activeSubmissions: {
    'submitted': 16,
    'under-review': 14,
    'revision': 9,
    'accepted': 4,
    'production': 8,
  },
  monthlyData: buildMonthlySubmissions(),
};

// ---- Usage & Impact ----

const buildMonthlyUsage = () => {
  const base = [
    { m: '2023-01', l: 'Ene 23', req: 940,  inv: 2350 },
    { m: '2023-02', l: 'Feb 23', req: 990,  inv: 2475 },
    { m: '2023-03', l: 'Mar 23', req: 1080, inv: 2700 },
    { m: '2023-04', l: 'Abr 23', req: 1030, inv: 2575 },
    { m: '2023-05', l: 'May 23', req: 1110, inv: 2775 },
    { m: '2023-06', l: 'Jun 23', req: 1160, inv: 2900 },
    { m: '2023-07', l: 'Jul 23', req: 980,  inv: 2450 },
    { m: '2023-08', l: 'Ago 23', req: 1010, inv: 2525 },
    { m: '2023-09', l: 'Sep 23', req: 1220, inv: 3050 },
    { m: '2023-10', l: 'Oct 23', req: 1310, inv: 3275 },
    { m: '2023-11', l: 'Nov 23', req: 1250, inv: 3125 },
    { m: '2023-12', l: 'Dic 23', req: 1070, inv: 2675 },
    { m: '2024-01', l: 'Ene 24', req: 1190, inv: 2975 },
    { m: '2024-02', l: 'Feb 24', req: 1270, inv: 3175 },
    { m: '2024-03', l: 'Mar 24', req: 1420, inv: 3550 },
    { m: '2024-04', l: 'Abr 24', req: 1340, inv: 3350 },
    { m: '2024-05', l: 'May 24', req: 1500, inv: 3750 },
    { m: '2024-06', l: 'Jun 24', req: 1560, inv: 3900 },
    { m: '2024-07', l: 'Jul 24', req: 1250, inv: 3125 },
    { m: '2024-08', l: 'Ago 24', req: 1300, inv: 3250 },
    { m: '2024-09', l: 'Sep 24', req: 1610, inv: 4025 },
    { m: '2024-10', l: 'Oct 24', req: 1770, inv: 4425 },
    { m: '2024-11', l: 'Nov 24', req: 1690, inv: 4225 },
    { m: '2024-12', l: 'Dic 24', req: 1450, inv: 3625 },
    { m: '2025-01', l: 'Ene 25', req: 1710, inv: 4275 },
    { m: '2025-02', l: 'Feb 25', req: 1840, inv: 4600 },
    { m: '2025-03', l: 'Mar 25', req: 1990, inv: 4975 },
    { m: '2025-04', l: 'Abr 25', req: 2040, inv: 5100 },
  ];
  return base.map(d => ({
    month: d.m,
    label: d.l,
    totalItemRequests: d.req,
    uniqueItemInvestigations: d.inv,
  }));
};

export const MOCK_USAGE: UsageMetrics = {
  totalRequestsLast12m: 20160,
  totalInvestigationsLast12m: 50400,
  avgMonthlyRequests: 1680,
  peakMonth: 'Abril 2025',
  peakRequests: 2040,
  monthlyData: buildMonthlyUsage(),
  topArticles: [
    {
      rank: 1,
      title: 'Envejecimiento demográfico en México: retos para la seguridad social y la salud pública',
      authors: 'Partida-Bush, V.; García-Guerrero, V.',
      year: 2021,
      doi: '10.24201/edu.v36i1.1978',
      totalRequests: 2214,
      uniqueInvestigations: 5535,
    },
    {
      rank: 2,
      title: 'Segregación residencial socioeconómica en la Zona Metropolitana del Valle de México, 2000-2020',
      authors: 'Rubalcava, R.M.; Schteingart, M.',
      year: 2020,
      doi: '10.24201/edu.v35i2.1914',
      totalRequests: 1932,
      uniqueInvestigations: 4830,
    },
    {
      rank: 3,
      title: 'Transición epidemiológica y mortalidad por enfermedades crónicas en México',
      authors: 'Lozano, R.; González-Block, M.A.',
      year: 2019,
      doi: '10.24201/edu.v34i1.1843',
      totalRequests: 1671,
      uniqueInvestigations: 4177,
    },
    {
      rank: 4,
      title: 'Migración interna y mercados laborales en ciudades medias del norte de México',
      authors: 'Sobrino, J.',
      year: 2022,
      doi: '10.24201/edu.v37i1.2041',
      totalRequests: 1325,
      uniqueInvestigations: 3312,
    },
    {
      rank: 5,
      title: 'Fecundidad adolescente en México: determinantes socioeconómicos y tendencias regionales',
      authors: 'Arceo-Gomez, E.O.; Campos-Vázquez, R.M.',
      year: 2021,
      doi: '10.24201/edu.v36i3.2012',
      totalRequests: 1188,
      uniqueInvestigations: 2970,
    },
    {
      rank: 6,
      title: 'Expansión urbana y pérdida de suelo agrícola en la periferia metropolitana de Guadalajara',
      authors: 'Hernández-Guerrero, J.; Vieyra, A.',
      year: 2023,
      doi: '10.24201/edu.v38i2.2089',
      totalRequests: 1054,
      uniqueInvestigations: 2635,
    },
    {
      rank: 7,
      title: 'Pobreza urbana y acceso diferencial a infraestructura básica en colonias populares de la CDMX',
      authors: 'Ziccardi, A.; González-Arellano, S.',
      year: 2020,
      doi: '10.24201/edu.v35i3.1938',
      totalRequests: 906,
      uniqueInvestigations: 2265,
    },
    {
      rank: 8,
      title: 'Migración internacional y remesas: impacto en comunidades de alta expulsión en Oaxaca',
      authors: 'Canales, A.I.; Montiel-Ishino, F.A.',
      year: 2018,
      doi: '10.24201/edu.v33i2.1781',
      totalRequests: 845,
      uniqueInvestigations: 2112,
    },
    {
      rank: 9,
      title: 'Desigualdad en el acceso a la vivienda: análisis longitudinal 1990-2020 en México',
      authors: 'Puebla-Cadena, C.',
      year: 2022,
      doi: '10.24201/edu.v37i3.2068',
      totalRequests: 763,
      uniqueInvestigations: 1907,
    },
    {
      rank: 10,
      title: 'Cambio climático y vulnerabilidad urbana: el caso de ciudades costeras en el Golfo de México',
      authors: 'Montero-Contreras, D.; Paleta-Pérez, O.',
      year: 2023,
      doi: '10.24201/edu.v38i1.2075',
      totalRequests: 708,
      uniqueInvestigations: 1770,
    },
  ],
  geographic: [
    { country: 'México',    flag: '🇲🇽', percent: 38, requests: 7661 },
    { country: 'España',    flag: '🇪🇸', percent: 14, requests: 2822 },
    { country: 'Colombia',  flag: '🇨🇴', percent: 11, requests: 2218 },
    { country: 'Argentina', flag: '🇦🇷', percent: 9,  requests: 1814 },
    { country: 'Chile',     flag: '🇨🇱', percent: 7,  requests: 1411 },
    { country: 'Brasil',    flag: '🇧🇷', percent: 6,  requests: 1210 },
    { country: 'Perú',      flag: '🇵🇪', percent: 4,  requests: 806 },
    { country: 'Venezuela', flag: '🇻🇪', percent: 3,  requests: 605 },
    { country: 'Otros LAC', flag: '🌎', percent: 5,  requests: 1008 },
    { country: 'Resto',     flag: '🌍', percent: 3,  requests: 605 },
  ],
};

// ---- Metadata ----

export const MOCK_METADATA: MetadataMetrics = {
  doiCoverage: 83,
  doiCoveragePost2018: 100,
  doiCoveragePre2018: 31,
  orcidAdoption: 29,
  rorCoverage: 37,
  abstractCompleteness: 96,
  keywordsCompleteness: 91,
  licenseCC: 88,
  openAlexIndexation: 74,
  languageDistribution: [
    { language: 'Español',   percent: 85 },
    { language: 'Inglés',    percent: 15 },
  ],
  missingDoi: [
    { title: 'La transición demográfica en México: balance y perspectivas', year: 1994, volume: '9', issue: '1' },
    { title: 'Distribución espacial de la población y desarrollo regional', year: 1997, volume: '12', issue: '2' },
    { title: 'Mortalidad infantil y condiciones de vida en zonas rurales marginadas', year: 1999, volume: '14', issue: '3' },
    { title: 'Crecimiento urbano y demanda de suelo en la Zona Metropolitana de Monterrey', year: 2001, volume: '16', issue: '1' },
    { title: 'Migración campo-ciudad y formación de asentamientos irregulares en el Distrito Federal', year: 2003, volume: '18', issue: '2' },
  ],
};

// ---- Audit (dPyx) ----

export const MOCK_AUDIT: AuditData = {
  globalScore: 187,
  globalMaxScore: 301,
  auditDate: '2026-04-10',
  auditor: 'dPyx by eScire',
  modules: [
    { code: 'M1', name: 'Presencia digital',        score: 48, maxScore: 75, findings: 3 },
    { code: 'M2', name: 'Contenido y estructura',   score: 52, maxScore: 80, findings: 5 },
    { code: 'M3', name: 'Visibilidad e indexación', score: 51, maxScore: 82, findings: 6 },
    { code: 'M4', name: 'Metadatos académicos',     score: 36, maxScore: 64, findings: 4 },
  ],
  findings: [
    // Critical
    {
      id: 'F-001',
      module: 'M3',
      moduleCode: 'M3',
      severity: 'critical',
      status: 'open',
      title: 'Ausencia de metatags citation_* en páginas de artículo',
      description:
        'Las páginas de artículo de Estudios Demográficos y Urbanos no incluyen metatags citation_title, citation_author, citation_journal_title ni citation_doi. Estos metadatos son requeridos por Google Scholar y otros motores académicos para indexar el contenido.',
      impact:
        'Los artículos no son detectados ni indexados correctamente por Google Scholar. Pérdida de visibilidad estimada en ~40% de búsquedas académicas sobre demografía y estudios urbanos.',
      recommendation:
        'Activar en OJS el plugin de Highwire Press o agregar manualmente los metatags <meta name="citation_*"> en el <head> de cada página de artículo.',
      effort: 'low',
    },
    {
      id: 'F-002',
      module: 'M3',
      moduleCode: 'M3',
      severity: 'critical',
      status: 'open',
      title: 'Sin Schema.org structured data (ScholarlyArticle)',
      description:
        'No existe ningún bloque JSON-LD con tipo ScholarlyArticle, Article o Person en las páginas del sitio. Los motores de búsqueda y los sistemas LLM con capacidad de rastreo dependen de structured data para interpretar el contenido académico.',
      impact:
        'Artículos invisibles para motores de búsqueda basados en structured data y para sistemas de RAG académico. Penalización en rankings de búsqueda en disciplinas con alta competencia bibliométrica como demografía.',
      recommendation:
        'Crear un plugin OJS que inyecte JSON-LD con ScholarlyArticle incluyendo headline, author (Person), datePublished, publisher, identifier (DOI), isAccessibleForFree y license.',
      effort: 'medium',
    },
    {
      id: 'F-003',
      module: 'M1',
      moduleCode: 'M1',
      severity: 'critical',
      status: 'open',
      title: 'robots.txt bloquea el rastreo de PDFs',
      description:
        'La configuración actual de robots.txt incluye reglas Disallow sobre rutas de descarga de archivos. Esto impide que GoogleBot y otros crawlers accedan a los PDFs de los artículos publicados en la revista.',
      impact:
        'Google no puede indexar el contenido completo de los artículos. Solo indexa páginas abstractas, lo que reduce la relevancia en resultados de búsqueda y dificulta el descubrimiento de artículos históricos del acervo de la revista (desde 1986).',
      recommendation:
        'Revisar y actualizar robots.txt para permitir el rastreo de PDFs. Eliminar las reglas Disallow que bloqueen rutas de artículos. Verificar con Google Search Console que las URLs de PDFs son rastreables.',
      effort: 'low',
    },
    {
      id: 'F-004',
      module: 'M2',
      moduleCode: 'M2',
      severity: 'critical',
      status: 'open',
      title: 'Ausencia de Open Graph meta tags',
      description:
        'Las páginas de artículo no incluyen og:title, og:description, og:image, og:type ni og:url. Esto afecta cómo se visualizan los artículos cuando se comparten en redes sociales y plataformas de mensajería académica.',
      impact:
        'Compartir artículos en LinkedIn, Twitter/X o grupos de WhatsApp académicos genera vistas previas vacías o incorrectas, reduciendo el engagement y la difusión orgánica entre investigadores de demografía y urbanismo.',
      recommendation:
        'Implementar el plugin OJS "Open Graph" o añadir metatags OG en el header del theme. La imagen og:image puede usar la portada del número o el logo institucional del COLMEX.',
      effort: 'low',
    },
    {
      id: 'F-005',
      module: 'M1',
      moduleCode: 'M1',
      severity: 'critical',
      status: 'open',
      title: 'Lighthouse performance score: 42/100',
      description:
        'El análisis de Lighthouse muestra un score de rendimiento de 42/100. Principales problemas: imágenes sin optimizar (peso promedio 450 KB), JavaScript bloqueante, tiempo de carga >4.2 s en conexión 4G simulada.',
      impact:
        'Google utiliza Core Web Vitals como factor de ranking. Un score bajo penaliza la visibilidad en búsquedas móviles, que representan una fracción creciente de accesos desde países LAC con conectividad limitada.',
      recommendation:
        'Optimizar imágenes con WebP, habilitar lazy loading, diferir JavaScript no crítico, activar compresión Gzip/Brotli en el servidor OJS, implementar caché de activos estáticos.',
      effort: 'high',
    },
    // Important
    {
      id: 'F-006',
      module: 'M4',
      moduleCode: 'M4',
      severity: 'important',
      status: 'open',
      title: 'ORCID no incluido en metadatos exportables',
      description:
        'Aunque el 29% de los autores tiene ORCID registrado en OJS, este identificador no se incluye en los metadatos exportados (CrossRef XML, Dublin Core, JATS XML). OpenAlex y Scopus no pueden hacer la conexión autor-artículo automáticamente.',
      impact:
        'Pérdida de atribución de citas. Investigadores de demografía con ORCID no ven reflejado su trabajo de EDU en sus perfiles de OpenAlex ni en los sistemas de evaluación de CONAHCYT.',
      recommendation:
        'Actualizar el plugin CrossRef de OJS al commit más reciente del repositorio PKP, que soporta ORCID en la exportación. Revisar el JATS XML template para incluir <contrib-id contrib-id-type="orcid">.',
      effort: 'medium',
    },
    {
      id: 'F-007',
      module: 'M3',
      moduleCode: 'M3',
      severity: 'important',
      status: 'open',
      title: 'Sin sitemap XML para artículos individuales',
      description:
        'El sitemap.xml actual solo incluye las páginas principales de la revista. No están incluidas las URLs de artículos individuales ni las páginas de números. Esto afecta especialmente al descubrimiento del extenso acervo histórico (1986-2017).',
      impact:
        'Google no descubre automáticamente artículos nuevos ni el acervo histórico. El tiempo entre publicación e indexación puede ser de semanas en lugar de días.',
      recommendation:
        'Instalar el plugin OJS "Sitemap" o generar un sitemap dinámico que incluya todas las URLs de artículos con su lastmod, changefreq y priority. Submeter a Google Search Console.',
      effort: 'low',
    },
    {
      id: 'F-008',
      module: 'M4',
      moduleCode: 'M4',
      severity: 'important',
      status: 'open',
      title: 'ROR de institución autora ausente en 63% de artículos',
      description:
        'Solo el 37% de los artículos incluye el identificador ROR de las instituciones de los autores. ROR está siendo adoptado como estándar por CrossRef, OpenAlex y los sistemas de reporte CRIS institucionales en México.',
      impact:
        'Las afiliaciones institucionales son incorrectamente identificadas en métricas de producción académica nacional. Impacta los reportes de producción de instituciones como UNAM, UAM y COLMEX ante CONAHCYT.',
      recommendation:
        'Implementar un workflow de enriquecimiento de metadatos post-aceptación usando la API ROR (ror.org/api) para búsqueda por nombre de institución. Considerar integración con el plugin OJS ROR.',
      effort: 'medium',
    },
    {
      id: 'F-009',
      module: 'M2',
      moduleCode: 'M2',
      severity: 'important',
      status: 'open',
      title: 'No hay versión HTTPS canónica configurada',
      description:
        'El sitio sirve contenido tanto en http:// como en https://. No existe redirección automática ni rel="canonical" que señale la versión preferida. Google trata ambas como URLs duplicadas.',
      impact:
        'Duplicate content penalty. El PageRank del dominio se divide entre las versiones HTTP y HTTPS, reduciendo la autoridad acumulada por la revista durante casi 40 años de publicación continua.',
      recommendation:
        'Configurar redirección 301 de http:// a https:// en el servidor web. Agregar <link rel="canonical"> en todas las páginas. Actualizar la URL base en config.inc.php de OJS.',
      effort: 'low',
    },
    {
      id: 'F-010',
      module: 'M3',
      moduleCode: 'M3',
      severity: 'important',
      status: 'open',
      title: 'Indexación en OpenAlex incompleta: 74% de artículos',
      description:
        'Según el análisis de OpenAlex, el 26% de los artículos de Estudios Demográficos y Urbanos con DOI no están presentes en la base de datos. Esto incluye artículos de 2019-2021 con DOI registrado pero no depositado completamente en CrossRef.',
      impact:
        'Las métricas bibliométricas calculadas desde OpenAlex subestiman el output real de la revista. Los artículos no indexados son invisibles para Lens.org, Dimensions y sistemas de evaluación nacionales e internacionales.',
      recommendation:
        'Verificar el depósito completo en CrossRef de todos los artículos con DOI. Para artículos con DOI registrado pero no resuelto, usar CrossRef Metadata Manager para corregir los registros.',
      effort: 'medium',
    },
    {
      id: 'F-011',
      module: 'M2',
      moduleCode: 'M2',
      severity: 'important',
      status: 'open',
      title: 'Ausencia de breadcrumbs estructurados',
      description:
        'Las páginas de artículo no muestran ni codifican breadcrumbs (Revista > Número > Artículo). Esto dificulta la navegación del usuario y elimina la oportunidad de rich snippets en resultados de búsqueda.',
      impact:
        'Menor CTR en resultados de búsqueda. Especialmente relevante para un acervo histórico extenso donde los lectores necesitan orientación sobre el contexto del artículo dentro de la colección.',
      recommendation:
        'Agregar breadcrumbs visibles en el theme de OJS y marcarlos con JSON-LD BreadcrumbList. La estructura debe ser: Inicio > Archivos > Vol. X, Núm. Y > Artículo.',
      effort: 'low',
    },
    {
      id: 'F-012',
      module: 'M1',
      moduleCode: 'M1',
      severity: 'important',
      status: 'open',
      title: 'Sin perfil verificado en Google Scholar para la revista',
      description:
        'Estudios Demográficos y Urbanos no tiene un perfil de revista verificado en Google Scholar. Esto impide gestionar qué artículos aparecen bajo el nombre de la revista y monitorizar las métricas h5-index directamente.',
      impact:
        'Artículos del acervo histórico pueden estar atribuidos a variantes del nombre de la revista o a nombres abreviados, fragmentando las métricas de citas en Google Scholar Metrics.',
      recommendation:
        'Crear y verificar el perfil de la revista en Google Scholar Metrics con el correo institucional de El Colegio de México. Reclamar todas las variantes del título de la revista.',
      effort: 'low',
    },
    {
      id: 'F-013',
      module: 'M4',
      moduleCode: 'M4',
      severity: 'important',
      status: 'in-progress',
      title: 'Licencia CC no visible en página de artículo (12% de artículos)',
      description:
        'El 12% de los artículos no muestran el logo ni el texto de licencia Creative Commons en la página web. Aunque están presentes en los metadatos XML, la ausencia visual genera desconfianza sobre los derechos de reutilización.',
      impact:
        'Menor reutilización de contenido en repositorios institucionales y bases de datos de acceso abierto. Los lectores que no ven la licencia asumen derechos restringidos.',
      recommendation:
        'Revisar el template de visualización de artículo en OJS. Agregar el bloque de licencia CC con logo, texto y enlace al deed en todas las páginas de artículo.',
      effort: 'low',
    },
    // Opportunities
    {
      id: 'F-014',
      module: 'M3',
      moduleCode: 'M3',
      severity: 'opportunity',
      status: 'open',
      title: 'Sin presencia en Semantic Scholar',
      description:
        'La revista no ha sido reclamada en Semantic Scholar (semanticscholar.org). Este índice es utilizado por sistemas LLM y herramientas de búsqueda académica con IA, con creciente relevancia en ciencias sociales y demografía.',
      impact:
        'Ausencia en un índice de creciente relevancia para la discoverability impulsada por IA en las disciplinas de demografía y estudios urbanos.',
      recommendation:
        'Registrar la revista en Semantic Scholar Venue Pages. Verificar que los artículos con DOI CrossRef están siendo cosechados correctamente.',
      effort: 'low',
    },
    {
      id: 'F-015',
      module: 'M2',
      moduleCode: 'M2',
      severity: 'opportunity',
      status: 'open',
      title: 'Sin RSS/Atom feed para nuevas publicaciones',
      description:
        'La revista no ofrece feed RSS ni Atom para suscripción a nuevas publicaciones. Esto limita la distribución automática a lectores y agregadores de contenido académico.',
      impact:
        'Menor fidelización de lectores y dependencia exclusiva del email y redes sociales para anunciar nuevos números. Especialmente relevante para investigadores que usan gestores de referencias con soporte RSS.',
      recommendation:
        'Activar el plugin RSS en OJS (incluido en la instalación base). Promover el feed en la homepage y en comunicaciones con autores, revisores y lectores.',
      effort: 'low',
    },
  ],
};

// ---- Benchmark ----

export const MOCK_BENCHMARK: BenchmarkData = {
  cohort: [
    {
      id: 'edu-colmex',
      name: 'Estudios Demográficos y Urbanos',
      shortName: 'EDU',
      country: 'México',
      issn: '2448-6515',
      hIndex: 22,
      citedness2yr: 0.95,
      worksCount: 1148,
      inDoaj: true,
      isBase: true,
    },
    {
      id: 'papeles-poblacion',
      name: 'Papeles de Población',
      shortName: 'Papeles Pob.',
      country: 'México',
      issn: '1405-7425',
      hIndex: 18,
      citedness2yr: 0.82,
      worksCount: 987,
      inDoaj: true,
    },
    {
      id: 'eure',
      name: 'EURE. Revista Latinoamericana de Estudios Urbano Regionales',
      shortName: 'EURE',
      country: 'Chile',
      issn: '0250-7161',
      hIndex: 28,
      citedness2yr: 1.24,
      worksCount: 1412,
      inDoaj: true,
    },
    {
      id: 'notas-poblacion',
      name: 'Notas de Población',
      shortName: 'Notas Pob.',
      country: 'Chile',
      issn: '0303-1829',
      hIndex: 14,
      citedness2yr: 0.67,
      worksCount: 724,
      inDoaj: false,
    },
    {
      id: 'revista-invi',
      name: 'Revista INVI',
      shortName: 'INVI',
      country: 'Chile',
      issn: '0718-8358',
      hIndex: 12,
      citedness2yr: 0.71,
      worksCount: 512,
      inDoaj: true,
    },
    {
      id: 'territorios',
      name: 'Territorios',
      shortName: 'Territorios',
      country: 'Colombia',
      issn: '0123-8418',
      hIndex: 10,
      citedness2yr: 0.58,
      worksCount: 398,
      inDoaj: true,
    },
    {
      id: 'gestion-politica',
      name: 'Gestión y Política Pública',
      shortName: 'GPP',
      country: 'México',
      issn: '1405-1079',
      hIndex: 16,
      citedness2yr: 0.74,
      worksCount: 678,
      inDoaj: true,
    },
    {
      id: 'estudios-sociologicos',
      name: 'Estudios Sociológicos',
      shortName: 'Est. Sociol.',
      country: 'México',
      issn: '0185-4186',
      hIndex: 19,
      citedness2yr: 0.88,
      worksCount: 892,
      inDoaj: false,
    },
    {
      id: 'rlp',
      name: 'Revista Latinoamericana de Población',
      shortName: 'RELAP',
      country: 'Argentina',
      issn: '1990-7273',
      hIndex: 8,
      citedness2yr: 0.44,
      worksCount: 312,
      inDoaj: true,
    },
    {
      id: 'cuadernos-geograficos',
      name: 'Cuadernos Geográficos',
      shortName: 'Cuad. Geog.',
      country: 'España',
      issn: '0210-5462',
      hIndex: 11,
      citedness2yr: 0.62,
      worksCount: 467,
      inDoaj: true,
    },
    {
      id: 'quivera',
      name: 'Quivera. Revista de Estudios Territoriales',
      shortName: 'Quivera',
      country: 'México',
      issn: '1405-8626',
      hIndex: 7,
      citedness2yr: 0.38,
      worksCount: 289,
      inDoaj: true,
    },
  ],
  productionTrend: [
    { year: 2018, base: 34, cohortMedian: 38, cohortQ1: 27, cohortQ3: 52 },
    { year: 2019, base: 37, cohortMedian: 40, cohortQ1: 29, cohortQ3: 55 },
    { year: 2020, base: 33, cohortMedian: 36, cohortQ1: 24, cohortQ3: 49 },
    { year: 2021, base: 40, cohortMedian: 39, cohortQ1: 28, cohortQ3: 54 },
    { year: 2022, base: 43, cohortMedian: 41, cohortQ1: 30, cohortQ3: 56 },
    { year: 2023, base: 46, cohortMedian: 42, cohortQ1: 31, cohortQ3: 57 },
    { year: 2024, base: 49, cohortMedian: 43, cohortQ1: 32, cohortQ3: 58 },
  ],
  citationTrend: [
    { year: 2018, base: 58,  cohortMedian: 51 },
    { year: 2019, base: 74,  cohortMedian: 63 },
    { year: 2020, base: 91,  cohortMedian: 78 },
    { year: 2021, base: 118, cohortMedian: 95 },
    { year: 2022, base: 134, cohortMedian: 108 },
    { year: 2023, base: 148, cohortMedian: 119 },
    { year: 2024, base: 156, cohortMedian: 125 },
  ],
  percentiles: [
    { metric: 'hIndex',       label: 'H-index',          value: 22,   cohortMedian: 14,   percentile: 62 },
    { metric: 'citedness2yr', label: 'Citedness 2Y',      value: 0.95, cohortMedian: 0.71, percentile: 55 },
    { metric: 'openAccess',   label: 'Open Access',       value: 100,  cohortMedian: 80,   percentile: 72 },
    { metric: 'worksCount',   label: 'Artículos totales', value: 1148, cohortMedian: 678,  percentile: 71 },
    { metric: 'doaj',         label: 'Presencia DOAJ',    value: 1,    cohortMedian: 0.73, percentile: 64 },
  ],
};

// ---- Recommendations ----

export const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'R-01',
    priority: 'immediate',
    category: 'seo',
    title: 'Implementar metatags citation_* en todas las páginas de artículo',
    rationale:
      'La ausencia de metatags citation_* es la causa principal de baja visibilidad en Google Scholar. Es la corrección de mayor impacto con menor esfuerzo técnico, especialmente crítica para un acervo de más de 1,100 artículos.',
    actions: [
      'Activar el plugin "Google Scholar Indexing" en OJS (incluido en OJS 3.3+)',
      'Verificar que el plugin esté habilitado para todas las secciones de la revista',
      'Probar con 3 artículos usando la herramienta de inspección de Google Scholar',
      'Esperar re-indexación (2-4 semanas) y monitorizar en Google Search Console',
    ],
    expectedImpact: 'Incremento del 40-60% en artículos indexados en Google Scholar en 60 días',
    effort: 'low',
    timeframe: '1-2 semanas',
    relatedFindings: ['F-001'],
  },
  {
    id: 'R-02',
    priority: 'immediate',
    category: 'seo',
    title: 'Corregir robots.txt para permitir rastreo de PDFs',
    rationale:
      'Bloquear los PDFs impide que Google indexe el contenido completo de los artículos de demografía y urbanismo. Es un cambio de configuración de un día con impacto inmediato en el acervo histórico.',
    actions: [
      'Editar robots.txt en el servidor: eliminar reglas Disallow para /article/ y /public/',
      'Mantener bloqueos solo para rutas administrativas de OJS',
      'Usar Google Search Console "Inspeccionar URL" para verificar que los PDFs son rastreables',
      'Resubmitir sitemap a Google Search Console',
    ],
    expectedImpact: 'Google puede indexar el contenido completo del acervo, mejorando ranking en búsquedas por contenido demográfico y urbano',
    effort: 'low',
    timeframe: '1 día',
    relatedFindings: ['F-003'],
  },
  {
    id: 'R-03',
    priority: 'immediate',
    category: 'seo',
    title: 'Agregar Open Graph meta tags al theme de OJS',
    rationale:
      'Las redes académicas (ResearchGate, Academia.edu) y profesionales (LinkedIn) usan OG tags para generar previsualizaciones. Impacto inmediato en la difusión social de artículos sobre temas de política urbana y demografía.',
    actions: [
      'Editar el archivo header.tpl del theme de OJS',
      'Agregar og:title, og:description, og:type (article), og:url, og:image',
      'Usar el logo de El Colegio de México o portada del número como og:image',
      'Probar con la herramienta de depuración de Open Graph de LinkedIn',
    ],
    expectedImpact: 'Mejor engagement en redes sociales, mayor difusión de artículos sobre política pública y demografía',
    effort: 'low',
    timeframe: '2-3 días',
    relatedFindings: ['F-004'],
  },
  {
    id: 'R-04',
    priority: 'short',
    category: 'metadata',
    title: 'Implementar Schema.org ScholarlyArticle en JSON-LD',
    rationale:
      'El structured data es creciente en importancia para la visibilidad en motores de búsqueda y sistemas de IA. ScholarlyArticle es el tipo más completo para artículos de demografía y ciencias sociales.',
    actions: [
      'Crear un plugin OJS de Schema.org (o adaptar uno del repositorio PKP)',
      'Implementar ScholarlyArticle con: headline, author, datePublished, publisher, identifier (DOI), isAccessibleForFree, license',
      'Agregar Person para cada autor con ORCID como sameAs cuando disponible',
      'Validar con Google Rich Results Test y Schema.org Validator',
    ],
    expectedImpact: 'Visibilidad en rich snippets de Google, mejor interpretación por LLMs académicos, posible inclusión en AI Overviews de Google para temas demográficos',
    effort: 'medium',
    timeframe: '2-4 semanas',
    relatedFindings: ['F-002'],
  },
  {
    id: 'R-05',
    priority: 'short',
    category: 'metadata',
    title: 'Incluir ORCID en metadatos exportables (CrossRef, JATS)',
    rationale:
      'El 29% de los autores ya tiene ORCID en OJS. Solo se necesita actualizar los templates de exportación para que ese dato llegue a CrossRef y por ende a OpenAlex y a los sistemas de evaluación de CONAHCYT.',
    actions: [
      'Actualizar el plugin CrossRef de OJS al commit más reciente del repositorio PKP',
      'Verificar que el JATS XML template incluye <contrib-id contrib-id-type="orcid">',
      'Configurar el workflow de producción para solicitar ORCID como campo obligatorio al aceptar artículos',
      'Lanzar campaña para que autores actuales registren su ORCID en el sistema',
    ],
    expectedImpact: 'Mejora en atribución de citas en OpenAlex y Scopus, aumento del ORCID adoption al 60%+ en 12 meses',
    effort: 'medium',
    timeframe: '3-6 semanas',
    relatedFindings: ['F-006'],
  },
  {
    id: 'R-06',
    priority: 'short',
    category: 'indexing',
    title: 'Generar sitemap XML completo y submeterlo a Google Search Console',
    rationale:
      'Un sitemap con todos los artículos permite a Google descubrir el extenso acervo histórico (1986-presente) y los nuevos artículos en días, no semanas.',
    actions: [
      'Activar el plugin "Sitemap" en OJS',
      'Configurar para incluir todas las URLs de artículos con lastmod, changefreq="monthly"',
      'Submeter sitemap en Google Search Console y Bing Webmaster Tools',
      'Configurar generación automática al publicar nuevos artículos',
    ],
    expectedImpact: 'Reducción del tiempo de indexación de nuevos artículos de semanas a 2-5 días; descubrimiento del acervo histórico',
    effort: 'low',
    timeframe: '1 semana',
    relatedFindings: ['F-007'],
  },
  {
    id: 'R-07',
    priority: 'short',
    category: 'visibility',
    title: 'Registrar la revista en Semantic Scholar y reclamar perfil',
    rationale:
      'Semantic Scholar es fuente de datos para sistemas LLM y herramientas de IA para investigación. La presencia es especialmente relevante para demografía y estudios urbanos, temas con alta demanda de síntesis automática.',
    actions: [
      'Crear cuenta institucional en Semantic Scholar',
      'Reclamar el perfil de la revista y verificar artículos indexados',
      'Reportar artículos faltantes usando el formulario de Semantic Scholar',
      'Activar notificaciones de nuevas citas',
    ],
    expectedImpact: 'Inclusión en búsquedas académicas asistidas por IA, visibilidad en sistemas de recomendación de literatura demográfica',
    effort: 'low',
    timeframe: '1 semana',
    relatedFindings: ['F-014'],
  },
  {
    id: 'R-08',
    priority: 'medium',
    category: 'metadata',
    title: 'Enriquecer metadatos ROR para afiliaciones de autores',
    rationale:
      'ROR es el estándar emergente para identificación institucional. Su adopción mejora la visibilidad de las instituciones mexicanas en reportes de producción académica nacional e internacional.',
    actions: [
      'Integrar la API de ROR (ror.org/api) en el flujo de gestión editorial de OJS',
      'Crear un script de enriquecimiento retroactivo para artículos 2010-2024',
      'Configurar el campo de afiliación en OJS con sugerencia automatizada de ROR',
      'Exportar los ROR enriquecidos en el CrossRef XML deposit',
    ],
    expectedImpact: 'Mejora en métricas de colaboración institucional, visibilidad en reportes de CONAHCYT e instituciones asociadas',
    effort: 'medium',
    timeframe: '1-2 meses',
    relatedFindings: ['F-008'],
  },
  {
    id: 'R-09',
    priority: 'medium',
    category: 'seo',
    title: 'Optimizar rendimiento web: objetivo Lighthouse > 70/100',
    rationale:
      'El score actual de 42/100 penaliza el ranking en búsquedas móviles y aumenta el abandono de lectores. Mejorar a 70+ tiene impacto directo en lectores de países LAC con conectividad limitada que acceden a datos demográficos de la región.',
    actions: [
      'Convertir todas las imágenes del theme a formato WebP',
      'Implementar lazy loading para imágenes y iframes',
      'Habilitar compresión Gzip/Brotli en el servidor Apache/Nginx',
      'Diferir la carga de JavaScript no crítico (analytics, social widgets)',
      'Configurar caché HTTP para activos estáticos (CSS, JS, imágenes)',
      'Evaluar CDN para servir PDFs y assets del acervo histórico',
    ],
    expectedImpact: 'Mejora del 20-30% en tiempo de carga, reducción de tasa de rebote, mejor ranking en búsquedas móviles',
    effort: 'high',
    timeframe: '4-8 semanas',
    relatedFindings: ['F-005'],
  },
  {
    id: 'R-10',
    priority: 'medium',
    category: 'editorial',
    title: 'Reducir tiempo de decisión editorial a <60 días',
    rationale:
      'El tiempo medio de 72 días está por encima del estándar para revistas de ciencias sociales de referencia (50-65 días). Optimizar el flujo de revisión mejora la competitividad para captar artículos de calidad sobre demografía aplicada.',
    actions: [
      'Implementar recordatorios automáticos a revisores en OJS (días 14, 21 y 28)',
      'Crear un pool de revisores de reserva especializados en demografía y urbanismo',
      'Establecer deadline estricto para decisión editorial post-revisión: máximo 10 días',
      'Reducir el tiempo de desk rejection de 14 a 7 días con rúbricas claras',
      'Generar dashboard interno para editores con alertas de manuscritos en retraso',
    ],
    expectedImpact: 'Reducción del tiempo de decisión a <60 días, mayor satisfacción de autores, mejor reputación editorial en el campo',
    effort: 'medium',
    timeframe: '1-3 meses',
  },
  {
    id: 'R-11',
    priority: 'structural',
    category: 'metadata',
    title: 'Registrar DOIs retroactivos para artículos 1986-2017',
    rationale:
      'Los artículos del acervo histórico sin DOI (se estiman más de 300 artículos) son invisibles para sistemas bibliométricos modernos. CrossRef ofrece registro retroactivo y el costo es manejable para El Colegio de México.',
    actions: [
      'Generar listado completo de artículos sin DOI desde el sistema OJS',
      'Digitalizar y verificar metadatos de artículos históricos (1986-2000) si no están en OJS',
      'Preparar el CrossRef XML batch deposit para todos los artículos sin DOI',
      'Registrar los DOIs con CrossRef (costo ~$1 por artículo para miembros)',
      'Actualizar los registros en OJS y notificar a los autores identificables',
    ],
    expectedImpact: 'Incremento de DOI coverage al 95%+, visibilidad completa del acervo histórico en sistemas bibliométricos modernos',
    effort: 'medium',
    timeframe: '3-6 meses',
    relatedFindings: ['F-010'],
  },
  {
    id: 'R-12',
    priority: 'structural',
    category: 'indexing',
    title: 'Estrategia de posicionamiento en bases de datos especializadas en demografía',
    rationale:
      'Estudios Demográficos y Urbanos no está en Population Index, POPLINE ni en el catálogo de bases especializadas de demografía. Estas bases son el punto de entrada para investigadores de la disciplina a nivel global.',
    actions: [
      'Solicitar evaluación para ingreso a POPLINE / DHS Program (demografía aplicada)',
      'Verificar cobertura y corregir registros en Latindex Catálogo 2.0',
      'Iniciar proceso de adhesión o actualización en Redalyc y SciELO México',
      'Explorar inclusión en Scopus (la revista cumple años de existencia y tiene DOAJ)',
      'Crear plan de acción para cumplimiento de criterios faltantes en cada índice',
    ],
    expectedImpact: 'Incremento sustancial de visibilidad en comunidad demográfica global, elegibilidad para financiamiento CONAHCYT, mayor atracción de autores internacionales',
    effort: 'high',
    timeframe: '6-18 meses',
  },
];
