const DEFAULT_COUNTRIES = [
  { id: "BLZ", name: "Belize", es: "Belice", flag: "🇧🇿", center: [17.2, -88.7] },
  { id: "GTM", name: "Guatemala", es: "Guatemala", flag: "🇬🇹", center: [15.7, -90.3] },
  { id: "HND", name: "Honduras", es: "Honduras", flag: "🇭🇳", center: [14.8, -86.5] },
  { id: "SLV", name: "El Salvador", es: "El Salvador", flag: "🇸🇻", center: [13.8, -88.9] },
  { id: "NIC", name: "Nicaragua", es: "Nicaragua", flag: "🇳🇮", center: [12.9, -85.0] },
  { id: "CRI", name: "Costa Rica", es: "Costa Rica", flag: "🇨🇷", center: [9.9, -84.2] },
  { id: "PAN", name: "Panama", es: "Panamá", flag: "🇵🇦", center: [8.6, -80.0] }
];

const INDICATORS = [
  {
    id: "GB.XPD.RSDV.GD.ZS",
    category: "science",
    name: { es: "Gasto en I+D (% del PIB)", en: "Research & development expenditure (% of GDP)" },
    unit: { es: "% del PIB", en: "% of GDP" },
    source: "World Bank / UNESCO UIS"
  },
  {
    id: "SP.POP.SCIE.RD.P6",
    category: "science",
    name: { es: "Investigadores por millón de habitantes", en: "Researchers per million people" },
    unit: { es: "Por millón de personas", en: "Per million people" },
    source: "World Bank / UNESCO UIS"
  },
  {
    id: "IP.PAT.RESD",
    category: "technology",
    name: { es: "Solicitudes de patentes de residentes", en: "Patent applications, residents" },
    unit: { es: "Solicitudes", en: "Applications" },
    source: "WIPO / World Bank"
  },
  {
    id: "IT.NET.USER.ZS",
    category: "technology",
    name: { es: "Personas que usan Internet", en: "Individuals using the Internet" },
    unit: { es: "% de la población", en: "% of population" },
    source: "ITU / World Bank"
  },
  {
    id: "TX.VAL.TECH.MF.ZS",
    category: "technology",
    name: { es: "Exportaciones de alta tecnología", en: "High-technology exports" },
    unit: { es: "% de exportaciones manufactureras", en: "% of manufactured exports" },
    source: "World Bank"
  },
  {
    id: "SE.TER.ENRR",
    category: "human",
    name: { es: "Matrícula bruta en educación terciaria", en: "School enrollment, tertiary" },
    unit: { es: "% bruto", en: "Gross enrollment ratio (%)" },
    source: "UNESCO UIS / World Bank"
  },
  {
    id: "NY.GDP.PCAP.PP.CD",
    category: "development",
    name: { es: "PIB per cápita, PPA", en: "GDP per capita, PPP" },
    unit: { es: "US$ internacionales corrientes", en: "Current international $" },
    source: "World Bank"
  }
];

const SERIES_COLORS = {
  BLZ: "#f2c14e",
  GTM: "#8aa4ff",
  HND: "#ff9b71",
  SLV: "#d68ce0",
  NIC: "#f08a7e",
  CRI: "#50d3d0",
  PAN: "#9ce2b3"
};

const INST_TYPE_COLORS = {
  education: "#50d3d0",
  facility: "#9ce2b3",
  government: "#e3bd75",
  nonprofit: "#d68ce0",
  healthcare: "#ff9b71",
  company: "#8aa4ff",
  other: "#93aebf"
};

const DIM_LABELS = {
  es: { science: "Ciencia", technology: "Tecnología", human: "Capital humano", development: "Desarrollo" },
  en: { science: "Science", technology: "Technology", human: "Human capital", development: "Development" }
};

const INST_TYPE_LABELS = {
  es: {
    education: "Educación",
    facility: "Centro / Lab",
    government: "Gobierno",
    nonprofit: "Sin fines de lucro",
    healthcare: "Salud",
    company: "Empresa",
    other: "Otra"
  },
  en: {
    education: "Education",
    facility: "Facility / Lab",
    government: "Government",
    nonprofit: "Nonprofit",
    healthcare: "Healthcare",
    company: "Company",
    other: "Other"
  }
};

const TEXT = {
  es: {
    pageTitle: "Atlas de Innovación | América Central",
    skipToContent: "Saltar al contenido principal",
    navExplorer: "Explorador",
    navSubnational: "Departamentos",
    navIndicators: "Indicadores",
    navCoverage: "Cobertura",
    navMethod: "Metodología",
    navSources: "Fuentes",
    openData: "SIN API KEY · LIBRE",
    menuOpen: "Abrir menú",
    menuClose: "Cerrar menú",
    eyebrow: "INTELIGENCIA TERRITORIAL · 7 PAÍSES · 97 REGIONES ADM1",
    heroLine1: "Mapeando el futuro",
    heroLine2: "de la innovación.",
    heroText: "Una plataforma regional abierta y 100 % gratuita —sin claves API ni suscripciones— con capas nacionales, departamentales, instituciones científicas verificadas y stack PostgreSQL/PostGIS.",
    exploreAtlas: "Explorar el atlas",
    exploreAdm1: "Ver departamentos (ADM1)",
    countries: "Países",
    adm1Stat: "Regiones ADM1",
    institutionsStat: "Instituciones",
    observationsStat: "Obs. Banco Mundial",
    coverageNote: "Belice (6) · Guatemala (22) · Honduras (18) · El Salvador (14) · Nicaragua (17) · Costa Rica (7) · Panamá (13)",
    section01: "01 / EXPLORACIÓN REGIONAL",
    mapTitle: "Panorama de innovación",
    mapIntro: "Alterna entre límites nacionales (ADM0), departamentos/provincias (ADM1) y puntos reales de universidades y centros indexados en OpenAlex. Nunca se asignan indicadores nacionales a provincias.",
    regionalMap: "MAPA INTERACTIVO",
    mapSub: "Límites nacionales · Natural Earth 1:50m",
    mapSubAdm1: "97 regiones ADM1 · geoBoundaries gbOpen + Natural Earth 1:10m (NIC)",
    layerCountries: "Países (7)",
    layerAdm1: "Departamentos (97)",
    toggleInst: "Instituciones",
    resetMap: "Ver región",
    resetChip: "REGIÓN",
    adm1MetricLabel: "CAPA ADM1 (OPENALEX)",
    metricInst: "Instituciones indexadas",
    metricWorks: "Publicaciones (OpenAlex)",
    metricCited: "Citas (OpenAlex)",
    metricNone: "Solo límites",
    loadingMap: "Cargando cartografía…",
    mapReady: "7 países · selecciona un territorio",
    mapReadyAdm1: "97 regiones ADM1 · haz clic para ver su ficha",
    mapFailed: "No fue posible cargar los límites cartográficos.",
    countryProfile: "PERFIL PAÍS",
    selectedCountry: "Territorio seleccionado",
    adm1Profile: "FICHA DEPARTAMENTAL",
    adm1ProfileSub: "Nivel subnacional ADM1 · OpenAlex CC0",
    availableIndicators: "Indicadores disponibles",
    latestYear: "Último año observado",
    viewIndicators: "Ver gráfico",
    viewCountryAdm1: "Sus regiones",
    adm1InstShort: "Instituciones",
    adm1WorksShort: "Publicaciones",
    adm1CitedShort: "Citas",
    adm1TopInstTitle: "Instituciones verificadas (OpenAlex)",
    backToCountry: "Ficha país",
    openAdm1Table: "Ver tabla",
    noInstInAdm1: "Sin instituciones indexadas en OpenAlex dentro de este territorio. Esto no implica ausencia de actividad económica o educativa.",
    sectionSubnational: "02 / DATOS DEPARTAMENTALES (ADM1)",
    subnationalTitle: "97 territorios con límites oficiales.",
    subnationalIntro: "Conteo real de universidades, centros e instituciones de investigación indexadas en OpenAlex (CC0) y geolocalizadas dentro de cada departamento, provincia, distrito o comarca. Cero significa sin registros indexados en OpenAlex.",
    searchAdm1Label: "BUSCAR TERRITORIO O INSTITUCIÓN",
    searchAdm1Placeholder: "Ej. San José, Guatemala, Zamorano, PA-8…",
    filterCountryLabel: "PAÍS",
    allCountriesOpt: "Todos (7 países)",
    sortLabel: "ORDENAR POR",
    sortWorks: "Publicaciones (desc)",
    sortInst: "Instituciones (desc)",
    sortCited: "Citas (desc)",
    sortName: "Nombre (A–Z)",
    exportAdm1Csv: "CSV ADM1",
    exportInstCsv: "CSV Inst.",
    colCode: "Código",
    colRegion: "Territorio",
    colCountry: "País",
    colType: "Tipo",
    colInst: "Inst.",
    colEdu: "Edu.",
    colWorks: "Obras",
    colCited: "Citas",
    colSource: "Límite",
    section02: "03 / PANEL DE INDICADORES",
    indicatorTitle: "Medir lo que importa.",
    indicatorIntro: "Indicadores nacionales comparables del Banco Mundial. Funciona en modo estático (GitHub Pages) o conectado directamente a tu instancia local gratuita de PostgreSQL/PostGIS + PostgREST.",
    chooseIndicator: "INDICADOR",
    yearLabel: "AÑO",
    latestOption: "Más reciente disponible",
    viewComparison: "Comparación",
    viewSeries: "Serie histórica",
    exportCsv: "CSV",
    refresh: "Actualizar",
    countryComparison: "COMPARACIÓN ENTRE PAÍSES",
    historicalSeries: "SERIE HISTÓRICA (2010+)",
    chartNote: "Se muestran únicamente observaciones publicadas. Los vacíos no equivalen a cero.",
    indicatorCatalog: "CATÁLOGO DE INDICADORES",
    sectionCoverage: "04 / AUDITORÍA DE COBERTURA",
    coverageTitle: "Transparencia sobre los vacíos.",
    coverageIntro: "Cada celda muestra cuántas observaciones publicadas existen y el rango temporal disponible. Haz clic en cualquier celda para abrir ese país e indicador.",
    countryCol: "País",
    covHigh: "12+ obs",
    covMid: "6–11 obs",
    covLow: "1–5 obs",
    covNone: "Sin dato",
    section03: "05 / MARCO DE INNOVACIÓN",
    dimensionsTitle: "Seis dimensiones. Una región.",
    dimensionsIntro: "El atlas organiza la evidencia en dimensiones complementarias. Las métricas departamentales actuales cubren instituciones y producción científica indexada en OpenAlex.",
    dimScience: "Ciencia e investigación",
    dimScienceText: "Publicaciones, investigadores, universidades, centros y producción científica.",
    dimTech: "Tecnología y conocimiento",
    dimTechText: "Patentes, adopción digital, conectividad y exportaciones de alta tecnología.",
    dimEntre: "Emprendimiento",
    dimEntreText: "Startups, incubadoras, aceleradoras, nuevas empresas e inversión.",
    dimInvest: "Inversión e I+D",
    dimInvestText: "Gasto en investigación, inversión pública y privada y financiamiento.",
    dimHuman: "Capital humano",
    dimHumanText: "Educación superior, formación STEM, talento y capacidades digitales.",
    dimDevelop: "Desarrollo territorial",
    dimDevelopText: "Productividad, empleo, infraestructura, conectividad y especialización regional.",
    section04: "06 / METODOLOGÍA Y POSTGIS",
    methodTitle: "Primero la evidencia. Después los rankings.",
    methodText: "Toda la plataforma —datos, APIs y base espacial— es 100 % libre, gratuita y sin claves API. PostgreSQL 16 + PostGIS 3.4 + PostgREST + pg_featureserv se ejecutan localmente mediante docker-compose.yml o psql, permitiendo consultas espaciales reales y conexión directa desde QGIS.",
    postgisHint: "API PostgREST en",
    tryLocalApi: "?api=http://localhost:3000",
    methodStep1: "Recolectar (sin API key)",
    methodStep1Text: "Banco Mundial, geoBoundaries, Natural Earth y OpenAlex.",
    methodStep2: "Validar y unir en espacio",
    methodStep2Text: "Point-in-polygon ADM1, detección de coordenadas anómalas y nulos explícitos.",
    methodStep3: "Almacenar en PostGIS",
    methodStep3Text: "SRID 4326, índices GIST, áreas geodésicas y RPCs GeoJSON.",
    methodStep4: "Publicar y conectar",
    methodStep4Text: "GitHub Pages estático, PostgREST anónimo y OGC Features para QGIS.",
    section05: "07 / FUENTES Y STACK 100 % LIBRE",
    sourcesTitle: "Sin registros. Sin claves API.",
    sourcesIntro: "Todas las APIs, cartografías y herramientas del stack son abiertas, gratuitas y operan sin autorización ni cuotas pagadas.",
    sourceWB: "Indicadores nacionales de desarrollo e I+D",
    sourceGB: "Límites departamentales y provinciales ADM1",
    sourceNE: "Límites ADM0 y respaldo completo NIC (17/17)",
    sourceOpenAlex: "333 instituciones, obras y citas geolocalizadas",
    sourcePostGIS: "Base espacial autohospedada con índices GIST",
    sourceREST: "REST/GeoJSON anónimo y OGC Features para QGIS",
    dataNoticeTitle: "Nota sobre los datos",
    dataNoticeText: "Los indicadores nacionales provienen del Banco Mundial y los registros departamentales de instituciones verificadas en OpenAlex. Los vacíos permanecen como nulos y no se sustituyen por ceros ni estimaciones.",
    footerText: "Proyecto abierto en desarrollo",
    noData: "Sin dato",
    noDataLong: "Sin dato publicado",
    loading: "Cargando dataset…",
    dataFallback: "Sin archivo de indicadores. Ejecute python scripts/update_world_bank.py.",
    selectCountry: "Seleccionar país",
    noObservations: "Sin observaciones disponibles para la selección.",
    diffYearsNote: "Los países tienen años de observación distintos",
    seriesNote: "Las líneas se interrumpen en años sin observación publicada (no se interpola ni se rellena con cero).",
    errorBadge: "con errores",
    obsUnit: "obs",
    backendStatic: "ESTÁTICO",
    backendPostgis: "POSTGIS EN VIVO",
    worksLabel: "obras",
    citedLabel: "citas",
    instLabel: "inst.",
    noneIndexed: "0 indexadas",
    onlyBoundaries: "Límites ADM1 sin escala"
  },
  en: {
    pageTitle: "Atlas of Innovation | Central America",
    skipToContent: "Skip to main content",
    navExplorer: "Explorer",
    navSubnational: "Departments",
    navIndicators: "Indicators",
    navCoverage: "Coverage",
    navMethod: "Methodology",
    navSources: "Sources",
    openData: "NO API KEY · FREE",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    eyebrow: "TERRITORIAL INTELLIGENCE · 7 COUNTRIES · 97 ADM1 REGIONS",
    heroLine1: "Mapping the future",
    heroLine2: "of innovation.",
    heroText: "A 100% free, open regional platform —zero API keys or subscriptions— with national and departmental layers, verified scientific institutions, and a self-hosted PostgreSQL/PostGIS stack.",
    exploreAtlas: "Explore the atlas",
    exploreAdm1: "View departments (ADM1)",
    countries: "Countries",
    adm1Stat: "ADM1 Regions",
    institutionsStat: "Institutions",
    observationsStat: "World Bank Obs.",
    coverageNote: "Belize (6) · Guatemala (22) · Honduras (18) · El Salvador (14) · Nicaragua (17) · Costa Rica (7) · Panama (13)",
    section01: "01 / REGIONAL EXPLORATION",
    mapTitle: "Innovation landscape",
    mapIntro: "Switch between national boundaries (ADM0), departments/provinces (ADM1), and real geocoded points for universities and research centers indexed in OpenAlex. National metrics are never downscaled.",
    regionalMap: "INTERACTIVE MAP",
    mapSub: "National boundaries · Natural Earth 1:50m",
    mapSubAdm1: "97 ADM1 regions · geoBoundaries gbOpen + Natural Earth 1:10m (NIC)",
    layerCountries: "Countries (7)",
    layerAdm1: "Departments (97)",
    toggleInst: "Institutions",
    resetMap: "Reset view",
    resetChip: "REGION",
    adm1MetricLabel: "ADM1 LAYER (OPENALEX)",
    metricInst: "Indexed institutions",
    metricWorks: "Publications (OpenAlex)",
    metricCited: "Citations (OpenAlex)",
    metricNone: "Boundaries only",
    loadingMap: "Loading map…",
    mapReady: "7 countries · select a territory",
    mapReadyAdm1: "97 ADM1 regions · click to open profile",
    mapFailed: "Unable to load boundary geometry.",
    countryProfile: "COUNTRY PROFILE",
    selectedCountry: "Selected territory",
    adm1Profile: "DEPARTMENTAL PROFILE",
    adm1ProfileSub: "Subnational ADM1 level · OpenAlex CC0",
    availableIndicators: "Available indicators",
    latestYear: "Latest observed year",
    viewIndicators: "View chart",
    viewCountryAdm1: "Its regions",
    adm1InstShort: "Institutions",
    adm1WorksShort: "Publications",
    adm1CitedShort: "Citations",
    adm1TopInstTitle: "Verified institutions (OpenAlex)",
    backToCountry: "Country profile",
    openAdm1Table: "View table",
    noInstInAdm1: "No OpenAlex-indexed institutions fall inside this unit. This does not imply absence of economic or educational activity.",
    sectionSubnational: "02 / DEPARTMENTAL DATA (ADM1)",
    subnationalTitle: "97 territories with official boundaries.",
    subnationalIntro: "Real counts of universities, research centers, and institutes indexed in OpenAlex (CC0) and geolocated inside each department, province, district, or comarca. Zero means no records indexed in OpenAlex.",
    searchAdm1Label: "SEARCH TERRITORY OR INSTITUTION",
    searchAdm1Placeholder: "E.g. San José, Guatemala, Zamorano, PA-8…",
    filterCountryLabel: "COUNTRY",
    allCountriesOpt: "All (7 countries)",
    sortLabel: "SORT BY",
    sortWorks: "Publications (desc)",
    sortInst: "Institutions (desc)",
    sortCited: "Citations (desc)",
    sortName: "Name (A–Z)",
    exportAdm1Csv: "ADM1 CSV",
    exportInstCsv: "Inst. CSV",
    colCode: "Code",
    colRegion: "Territory",
    colCountry: "Country",
    colType: "Type",
    colInst: "Inst.",
    colEdu: "Edu.",
    colWorks: "Works",
    colCited: "Cited",
    colSource: "Boundary",
    section02: "03 / INDICATOR DASHBOARD",
    indicatorTitle: "Measure what matters.",
    indicatorIntro: "Comparable national World Bank indicators. Runs statically on GitHub Pages or connected live to your free self-hosted PostgreSQL/PostGIS + PostgREST instance.",
    chooseIndicator: "INDICATOR",
    yearLabel: "YEAR",
    latestOption: "Latest available",
    viewComparison: "Comparison",
    viewSeries: "Time series",
    exportCsv: "CSV",
    refresh: "Refresh",
    countryComparison: "COUNTRY COMPARISON",
    historicalSeries: "TIME SERIES (2010+)",
    chartNote: "Only published observations are shown. Missing values are not zero.",
    indicatorCatalog: "INDICATOR CATALOG",
    sectionCoverage: "04 / COVERAGE AUDIT",
    coverageTitle: "Transparency on data gaps.",
    coverageIntro: "Each cell displays how many published observations exist and the available year span. Click any cell to open that country and indicator.",
    countryCol: "Country",
    covHigh: "12+ obs",
    covMid: "6–11 obs",
    covLow: "1–5 obs",
    covNone: "No data",
    section03: "05 / INNOVATION FRAMEWORK",
    dimensionsTitle: "Six lenses. One region.",
    dimensionsIntro: "The atlas organizes evidence into complementary dimensions. Current departmental metrics cover OpenAlex-indexed institutions and scientific output.",
    dimScience: "Science & research",
    dimScienceText: "Publications, researchers, universities, research centers and scientific output.",
    dimTech: "Technology & knowledge",
    dimTechText: "Patents, digital adoption, connectivity and high-technology exports.",
    dimEntre: "Entrepreneurship",
    dimEntreText: "Startups, incubators, accelerators, new firms and investment.",
    dimInvest: "Investment & R&D",
    dimInvestText: "Research expenditure, public and private investment and funding.",
    dimHuman: "Human capital",
    dimHumanText: "Higher education, STEM training, talent and digital capabilities.",
    dimDevelop: "Territorial development",
    dimDevelopText: "Productivity, employment, infrastructure, connectivity and regional specialization.",
    section04: "06 / METHODOLOGY & POSTGIS",
    methodTitle: "Evidence before rankings.",
    methodText: "The entire platform —data, APIs and spatial database— is 100% free, open-source and requires zero API keys. PostgreSQL 16 + PostGIS 3.4 + PostgREST + pg_featureserv run locally via docker-compose.yml or psql for real spatial queries and direct QGIS access.",
    postgisHint: "PostgREST API at",
    tryLocalApi: "?api=http://localhost:3000",
    methodStep1: "Collect (no API key)",
    methodStep1Text: "World Bank, geoBoundaries, Natural Earth and OpenAlex.",
    methodStep2: "Validate & spatial join",
    methodStep2Text: "ADM1 point-in-polygon, anomaly detection and explicit nulls.",
    methodStep3: "Store in PostGIS",
    methodStep3Text: "SRID 4326, GIST indexes, geodesic areas and GeoJSON RPCs.",
    methodStep4: "Publish & connect",
    methodStep4Text: "Static GitHub Pages, anonymous PostgREST and OGC Features for QGIS.",
    section05: "07 / SOURCES & 100% FREE STACK",
    sourcesTitle: "No sign-ups. No API keys.",
    sourcesIntro: "Every API, boundary dataset and platform tool in the stack is open, free and operates without authorization or paid tiers.",
    sourceWB: "National development and R&D indicators",
    sourceGB: "Departmental and provincial ADM1 boundaries",
    sourceNE: "ADM0 boundaries & complete NIC fallback (17/17)",
    sourceOpenAlex: "333 geolocated institutions, works and citations",
    sourcePostGIS: "Self-hosted spatial database with GIST indexes",
    sourceREST: "Anonymous REST/GeoJSON & OGC Features for QGIS",
    dataNoticeTitle: "Data note",
    dataNoticeText: "National indicators come from the World Bank API and departmental records from verified OpenAlex institutions. Gaps remain null and are never replaced with zeros or estimates.",
    footerText: "Open project in development",
    noData: "No data",
    noDataLong: "No published data",
    loading: "Loading dataset…",
    dataFallback: "Indicator file missing. Run python scripts/update_world_bank.py.",
    selectCountry: "Select country",
    noObservations: "No observations available for this selection.",
    diffYearsNote: "Countries have observations from different years",
    seriesNote: "Lines break on years without published observations (never interpolated or zero-filled).",
    errorBadge: "with errors",
    obsUnit: "obs",
    backendStatic: "STATIC",
    backendPostgis: "LIVE POSTGIS",
    worksLabel: "works",
    citedLabel: "cited",
    instLabel: "inst.",
    noneIndexed: "0 indexed",
    onlyBoundaries: "ADM1 boundaries only"
  }
};

// Optional live PostGIS/PostgREST mode via ?api=http://localhost:3000 (zero auth)
const params = new URLSearchParams(window.location.search);
const requestedApi = params.get("api") ? params.get("api").replace(/\/+$/, "") : null;
let activeBackend = "static"; // "static" | "postgis"

let lang = "es";
let COUNTRIES = DEFAULT_COUNTRIES.slice();
let selected = "CRI";
let selectedAdm1 = null;
let profileMode = "country"; // "country" | "adm1"
let mapLevel = "countries"; // "countries" | "adm1"
let showInstitutions = false;
let adm1Metric = "institutions_count";
let selectedIndicator = INDICATORS[0].id;
let selectedYear = "latest";
let chartMode = "comparison";

let dataset = { metadata: {}, countries: {} };
let datasetLoaded = false;
let datasetError = false;
let adm0Geo = null;
let adm1Geo = null;
let adm1Summary = [];
let adm1Meta = {};
let institutions = [];
let instMeta = {};

let map, countryLayerGroup, adm1LayerGroup, instLayerGroup;
let countryLayers = {};
let adm1Layers = {};
let mapLoaded = false;
let chart = null;

const $ = id => document.getElementById(id);
const t = key => (TEXT[lang] && TEXT[lang][key]) || key;
const countryName = c => (lang === "es" ? c.es : c.name);
const countryById = id => COUNTRIES.find(x => x.id === id);
const getIndicatorMeta = id => INDICATORS.find(x => x.id === id) || INDICATORS[0];

function fmt(n, maxDigits = 2) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  return new Intl.NumberFormat(lang === "es" ? "es-CR" : "en-US", {
    maximumFractionDigits: maxDigits
  }).format(Number(n));
}

function fmtCompact(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  const num = Number(n);
  if (Math.abs(num) >= 10000) {
    return new Intl.NumberFormat(lang === "es" ? "es-CR" : "en-US", {
      notation: "compact",
      maximumFractionDigits: 1
    }).format(num);
  }
  return fmt(num, Math.abs(num) >= 100 ? 0 : 2);
}

function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat(lang === "es" ? "es-CR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(d);
}

function safeUrl(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
  } catch (_e) {
    return null;
  }
}

function getIndicatorEntry(countryId, indicatorId) {
  return dataset.countries?.[countryId]?.indicators?.[indicatorId] || null;
}

function getObservations(countryId, indicatorId) {
  const obs = getIndicatorEntry(countryId, indicatorId)?.observations;
  return Array.isArray(obs) ? obs : [];
}

function latestObservation(countryId, indicatorId) {
  const valid = getObservations(countryId, indicatorId).filter(
    x => x && x.value !== null && x.value !== undefined
  );
  if (!valid.length) return null;
  return valid.reduce((best, cur) => (cur.year > best.year ? cur : best));
}

function getValueForSelection(countryId, indicatorId, year) {
  if (year !== "latest") {
    const row = getObservations(countryId, indicatorId).find(o => String(o.year) === String(year));
    return row && row.value !== null && row.value !== undefined ? row : null;
  }
  return latestObservation(countryId, indicatorId);
}

function computeDatasetStats() {
  const seriesTotal = COUNTRIES.length * INDICATORS.length;
  let seriesWithData = 0;
  let seriesFailed = 0;
  let nonNull = 0;
  COUNTRIES.forEach(c => {
    INDICATORS.forEach(ind => {
      const entry = getIndicatorEntry(c.id, ind.id);
      if (entry?.error) seriesFailed++;
      const obs = Array.isArray(entry?.observations) ? entry.observations : [];
      const nn = obs.filter(o => o && o.value !== null && o.value !== undefined).length;
      nonNull += nn;
      if (nn > 0) seriesWithData++;
    });
  });
  return { seriesTotal, seriesWithData, seriesFailed, nonNull };
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t("pageTitle");
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (TEXT[lang][key]) el.textContent = TEXT[lang][key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (TEXT[lang][key]) el.setAttribute("placeholder", TEXT[lang][key]);
  });

  const langBtn = $("langToggle");
  langBtn.textContent = lang === "es" ? "EN" : "ES";
  langBtn.setAttribute("aria-label", lang === "es" ? "Switch language to English" : "Cambiar idioma a español");
  updateMenuAria();
  updateMapChrome();
  updateDataStatus();
  buildCountrySelector();
  buildAdm1CountryFilter();
  buildIndicatorControls();
  renderProfile();
  renderChart();
  renderCoverageMatrix();
  renderSubnationalTable();
  renderChoroplethLegend();
  refreshAllTooltips();
}

function updateMenuAria() {
  const expanded = $("menuToggle").getAttribute("aria-expanded") === "true";
  $("menuToggle").setAttribute("aria-label", expanded ? t("menuClose") : t("menuOpen"));
}

function updateMapChrome() {
  const isAdm1 = mapLevel === "adm1";
  $("layerCountries").classList.toggle("active", !isAdm1);
  $("layerCountries").setAttribute("aria-pressed", String(!isAdm1));
  $("layerAdm1").classList.toggle("active", isAdm1);
  $("layerAdm1").setAttribute("aria-pressed", String(isAdm1));
  $("toggleInstitutions").setAttribute("aria-pressed", String(showInstitutions));
  $("adm1LegendBar").classList.toggle("hidden", !isAdm1);
  $("mapSubLabel").textContent = isAdm1 ? t("mapSubAdm1") : t("mapSub");
  if (mapLoaded) {
    $("mapStatus").textContent = isAdm1 ? t("mapReadyAdm1") : t("mapReady");
  }
}

function updateDataStatus() {
  const dot = $("dataStatusDot");
  const text = $("dataStatusText");
  const fresh = $("dataFreshness");
  const badge = $("backendBadge");
  const notice = $("dataNotice");
  const noticeText = $("dataNoticeText");

  badge.textContent = activeBackend === "postgis" ? t("backendPostgis") : t("backendStatic");
  badge.classList.toggle("postgis", activeBackend === "postgis");

  if (dataset.metadata?.version) {
    $("heroVersion").textContent = "v" + dataset.metadata.version;
  }
  if (adm1Summary.length) {
    $("statAdm1").textContent = String(adm1Summary.length);
  }
  if (institutions.length) {
    $("statInstitutions").textContent = fmt(institutions.length, 0);
  }

  if (datasetError) {
    dot.className = "status-dot warn";
    text.textContent = t("dataFallback");
    fresh.textContent = "";
    $("statObservations").textContent = "0";
    notice.classList.remove("ok");
    return;
  }
  if (!datasetLoaded) {
    dot.className = "status-dot pending";
    text.textContent = t("loading");
    return;
  }

  const s = computeDatasetStats();
  $("statObservations").textContent = fmt(s.nonNull, 0);

  if (s.seriesFailed > 0) {
    dot.className = "status-dot warn";
    text.textContent =
      lang === "es"
        ? `Datos parciales: ${s.seriesWithData}/${s.seriesTotal} series (${s.seriesFailed} ${t("errorBadge")})`
        : `Partial data: ${s.seriesWithData}/${s.seriesTotal} series (${s.seriesFailed} ${t("errorBadge")})`;
    notice.classList.remove("ok");
  } else {
    dot.className = "status-dot ok";
    text.textContent =
      lang === "es"
        ? `Banco Mundial: ${s.seriesWithData}/${s.seriesTotal} series · ${fmt(s.nonNull, 0)} observaciones`
        : `World Bank: ${s.seriesWithData}/${s.seriesTotal} series · ${fmt(s.nonNull, 0)} observations`;
    notice.classList.add("ok");
    noticeText.textContent =
      lang === "es"
        ? `Mostrando ${fmt(s.nonNull, 0)} observaciones nacionales reales del Banco Mundial, ${adm1Summary.length || 97} regiones ADM1 (geoBoundaries + Natural Earth 1:10m para Nicaragua) y ${institutions.length || 333} instituciones verificadas de OpenAlex (CC0). Todas las APIs son gratuitas y sin clave API.`
        : `Showing ${fmt(s.nonNull, 0)} real national World Bank observations, ${adm1Summary.length || 97} ADM1 regions (geoBoundaries + Natural Earth 1:10m for Nicaragua), and ${institutions.length || 333} verified OpenAlex institutions (CC0). All APIs are free and require zero API keys.`;
  }

  const parts = [];
  if (dataset.metadata?.source_last_updated) {
    parts.push(
      lang === "es"
        ? `Fuente: ${fmtDate(dataset.metadata.source_last_updated)}`
        : `Source: ${fmtDate(dataset.metadata.source_last_updated)}`
    );
  }
  if (dataset.metadata?.generated_at) {
    parts.push(
      lang === "es"
        ? `Consulta: ${fmtDate(dataset.metadata.generated_at)}`
        : `Fetched: ${fmtDate(dataset.metadata.generated_at)}`
    );
  }
  fresh.textContent = parts.join(" · ");
}

function buildCountrySelector() {
  const container = $("countrySelector");
  container.textContent = "";
  COUNTRIES.forEach(c => {
    const b = document.createElement("button");
    b.className = "country-chip" + (c.id === selected ? " active" : "");
    b.type = "button";
    b.textContent = c.id;
    b.title = countryName(c);
    b.setAttribute("aria-label", `${t("selectCountry")} ${countryName(c)}`);
    b.setAttribute("aria-pressed", String(c.id === selected));
    b.addEventListener("click", () => selectCountry(c.id, true));
    container.appendChild(b);
  });

  const resetBtn = document.createElement("button");
  resetBtn.className = "country-chip reset-chip";
  resetBtn.type = "button";
  resetBtn.textContent = t("resetChip");
  resetBtn.title = t("resetMap");
  resetBtn.addEventListener("click", resetMapView);
  container.appendChild(resetBtn);
}

function renderProfile() {
  const isAdm1 = profileMode === "adm1" && selectedAdm1;
  $("countryProfileView").classList.toggle("hidden", isAdm1);
  $("adm1ProfileView").classList.toggle("hidden", !isAdm1);
  $("profileHeaderTitle").textContent = isAdm1 ? t("adm1Profile") : t("countryProfile");
  $("profileHeaderSub").textContent = isAdm1 ? t("adm1ProfileSub") : t("selectedCountry");

  if (isAdm1) {
    renderAdm1Profile();
  } else {
    renderCountryProfile();
  }
  updateMapStyles();
}

function renderCountryProfile() {
  const c = countryById(selected);
  if (!c) return;
  const idx = COUNTRIES.indexOf(c) + 1;
  $("countryFlag").textContent = c.flag;
  $("countryName").textContent = countryName(c);
  $("countryRegion").textContent = lang === "es" ? "AMÉRICA CENTRAL" : "CENTRAL AMERICA";
  $("countryIndex").textContent = `${String(idx).padStart(2, "0")} / ${String(COUNTRIES.length).padStart(2, "0")}`;

  let count = 0;
  const years = [];
  const listEl = $("countryIndicatorList");
  listEl.textContent = "";

  INDICATORS.forEach(ind => {
    const obs = latestObservation(c.id, ind.id);
    if (obs) {
      count++;
      years.push(obs.year);
    }
    const row = document.createElement("button");
    row.type = "button";
    row.className = "country-ind-row" + (ind.id === selectedIndicator ? " active" : "");

    const nameSpan = document.createElement("span");
    nameSpan.className = "country-ind-name";
    nameSpan.textContent = ind.name[lang];

    const valWrap = document.createElement("span");
    valWrap.className = "country-ind-val" + (obs ? "" : " missing");
    const valStrong = document.createElement("strong");
    valStrong.textContent = obs ? fmtCompact(obs.value) : t("noData");
    const valSmall = document.createElement("small");
    valSmall.textContent = obs ? String(obs.year) : "—";
    valWrap.appendChild(valStrong);
    valWrap.appendChild(valSmall);

    row.appendChild(nameSpan);
    row.appendChild(valWrap);
    row.addEventListener("click", () => {
      selectedIndicator = ind.id;
      selectedYear = "latest";
      buildIndicatorControls();
      renderProfile();
      renderChart();
      refreshAllTooltips();
      $("indicators").scrollIntoView({ behavior: "smooth" });
    });
    listEl.appendChild(row);
  });

  $("availableCount").textContent = `${count} / ${INDICATORS.length}`;
  $("latestYear").textContent = years.length ? String(Math.max(...years)) : "—";

  document.querySelectorAll(".country-chip").forEach(b => {
    const isActive = b.textContent === c.id;
    b.classList.toggle("active", isActive);
    if (!b.classList.contains("reset-chip")) {
      b.setAttribute("aria-pressed", String(isActive));
    }
  });
}

function renderAdm1Profile() {
  const reg = adm1Summary.find(r => r.adm1_code === selectedAdm1);
  if (!reg) {
    profileMode = "country";
    renderCountryProfile();
    return;
  }
  const c = countryById(reg.iso3);
  $("adm1Flag").textContent = c ? c.flag : "📍";
  $("adm1Name").textContent = reg.name;
  const uType = lang === "es" ? reg.unit_type_es : reg.unit_type_en;
  const cName = lang === "es" ? reg.country_es : reg.country_en;
  $("adm1Meta").textContent = `${reg.adm1_code} · ${uType} · ${cName}`;
  const cRegions = adm1Summary.filter(r => r.iso3 === reg.iso3);
  const pos = cRegions.findIndex(r => r.adm1_code === reg.adm1_code) + 1;
  $("countryIndex").textContent = `${String(pos).padStart(2, "0")} / ${String(cRegions.length).padStart(2, "0")}`;

  $("adm1InstCount").textContent = fmt(reg.institutions_count, 0);
  $("adm1WorksCount").textContent = fmt(reg.works_count, 0);
  $("adm1CitedCount").textContent = fmt(reg.cited_by_count, 0);

  const srcText = `${reg.source || "geoBoundaries"} · ${reg.boundary_year || "—"} · ${reg.license || ""}`;
  $("adm1SourceLine").textContent = srcText;

  const list = $("adm1InstList");
  list.textContent = "";
  const localInsts = institutions
    .filter(i => i.adm1_code === reg.adm1_code)
    .sort((a, b) => b.works_count - a.works_count);

  if (!localInsts.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = t("noInstInAdm1");
    list.appendChild(empty);
    return;
  }

  localInsts.slice(0, 12).forEach(inst => {
    const card = document.createElement("div");
    card.className = "adm1-inst-card";

    const title = document.createElement("strong");
    title.textContent = inst.name;
    card.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "adm1-inst-card-meta";
    const typeLabel = INST_TYPE_LABELS[lang][inst.type] || inst.type;
    const left = document.createElement("span");
    left.textContent = `${typeLabel}${inst.city ? " · " + inst.city : ""}`;
    const right = document.createElement("span");
    right.textContent = `${fmt(inst.works_count, 0)} ${t("worksLabel")}`;
    meta.appendChild(left);
    meta.appendChild(right);
    card.appendChild(meta);

    const links = document.createElement("div");
    links.className = "adm1-inst-card-links";
    const oaUrl = safeUrl(inst.openalex_id);
    if (oaUrl) {
      const a = document.createElement("a");
      a.href = oaUrl;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "OpenAlex ↗";
      links.appendChild(a);
    }
    const rorUrl = safeUrl(inst.ror);
    if (rorUrl) {
      const a = document.createElement("a");
      a.href = rorUrl;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "ROR ↗";
      links.appendChild(a);
    }
    const webUrl = safeUrl(inst.homepage_url);
    if (webUrl) {
      const a = document.createElement("a");
      a.href = webUrl;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Web ↗";
      links.appendChild(a);
    }
    if (links.childNodes.length) card.appendChild(links);

    list.appendChild(card);
  });
}

function selectCountry(id, zoom = false) {
  if (!countryById(id)) return;
  selected = id;
  profileMode = "country";
  renderProfile();
  renderChart();
  if (zoom && countryLayers[id] && map) {
    map.fitBounds(countryLayers[id].getBounds(), { padding: [36, 36], maxZoom: 7 });
  }
}

function selectAdm1(adm1Code, zoom = true, scrollToMap = false) {
  const reg = adm1Summary.find(r => r.adm1_code === adm1Code);
  if (!reg) return;
  selected = reg.iso3;
  selectedAdm1 = adm1Code;
  profileMode = "adm1";
  if (mapLevel !== "adm1") {
    setMapLevel("adm1", false);
  }
  renderProfile();
  renderSubnationalTable();
  if (zoom && adm1Layers[adm1Code] && map) {
    map.fitBounds(adm1Layers[adm1Code].getBounds(), { padding: [40, 40], maxZoom: 9 });
  }
  if (scrollToMap) {
    $("explorer").scrollIntoView({ behavior: "smooth" });
  }
}

function resetMapView() {
  if (mapLevel === "adm1" && adm1LayerGroup && adm1LayerGroup.getLayers().length && map) {
    const bounds = adm1LayerGroup.getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [22, 22] });
  } else if (countryLayerGroup && countryLayerGroup.getLayers().length && map) {
    const bounds = countryLayerGroup.getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [22, 22] });
  } else if (map) {
    map.setView([13.2, -85.4], 5);
  }
}

function countryStyle(id) {
  const isSelected = id === selected;
  return {
    color: isSelected ? "#74e2d5" : "#5e879b",
    weight: isSelected ? 2.4 : 1.1,
    fillColor: isSelected ? "#2c8c91" : "#16384b",
    fillOpacity: isSelected ? 0.65 : 0.42
  };
}

function adm1ColorScale(metric, value) {
  if (metric === "none") return "#16384b";
  if (!value || value <= 0) return "#0f2536";
  if (metric === "institutions_count") {
    if (value >= 15) return "#50d3d0";
    if (value >= 5) return "#2ea6a8";
    if (value >= 2) return "#1f6f7f";
    return "#1a4d62";
  }
  if (metric === "works_count") {
    if (value >= 10000) return "#50d3d0";
    if (value >= 1000) return "#2ea6a8";
    if (value >= 100) return "#1f6f7f";
    return "#1a4d62";
  }
  // cited_by_count
  if (value >= 100000) return "#50d3d0";
  if (value >= 10000) return "#2ea6a8";
  if (value >= 1000) return "#1f6f7f";
  return "#1a4d62";
}

function renderChoroplethLegend() {
  const box = $("choroplethLegend");
  if (!box) return;
  box.textContent = "";
  let bins;
  if (adm1Metric === "none") {
    const s = document.createElement("span");
    s.textContent = t("onlyBoundaries");
    box.appendChild(s);
    return;
  } else if (adm1Metric === "institutions_count") {
    bins = [
      ["#0f2536", t("noneIndexed")],
      ["#1a4d62", "1"],
      ["#1f6f7f", "2–4"],
      ["#2ea6a8", "5–14"],
      ["#50d3d0", "15+"]
    ];
  } else if (adm1Metric === "works_count") {
    bins = [
      ["#0f2536", "0"],
      ["#1a4d62", "1–99"],
      ["#1f6f7f", "100–999"],
      ["#2ea6a8", "1k–9.9k"],
      ["#50d3d0", "10k+"]
    ];
  } else {
    bins = [
      ["#0f2536", "0"],
      ["#1a4d62", "1–999"],
      ["#1f6f7f", "1k–9.9k"],
      ["#2ea6a8", "10k–99k"],
      ["#50d3d0", "100k+"]
    ];
  }
  bins.forEach(([color, label]) => {
    const s = document.createElement("span");
    const swatch = document.createElement("i");
    swatch.style.background = color;
    s.appendChild(swatch);
    s.appendChild(document.createTextNode(label));
    box.appendChild(s);
  });
}

function adm1Style(props) {
  const isSel = props.adm1_code === selectedAdm1;
  const val = Number(props[adm1Metric] || 0);
  return {
    color: isSel ? "#e8fffc" : "#3f6579",
    weight: isSel ? 2.4 : 0.85,
    fillColor: adm1ColorScale(adm1Metric, val),
    fillOpacity: adm1Metric === "none" ? 0.35 : isSel ? 0.9 : 0.76
  };
}

function updateMapStyles() {
  Object.entries(countryLayers).forEach(([id, layer]) => {
    layer.setStyle(countryStyle(id));
  });
  Object.entries(adm1Layers).forEach(([code, layer]) => {
    if (layer.feature && layer.feature.properties) {
      layer.setStyle(adm1Style(layer.feature.properties));
    }
  });
}

function buildCountryTooltip(c) {
  const ind = getIndicatorMeta(selectedIndicator);
  const obs = getValueForSelection(c.id, ind.id, selectedYear);
  const line = obs
    ? `${fmt(obs.value)} ${ind.unit[lang]} (${obs.year})`
    : t("noDataLong");
  const div = document.createElement("div");
  const strong = document.createElement("strong");
  strong.textContent = `${c.flag} ${countryName(c)}`;
  const span = document.createElement("span");
  span.textContent = line;
  div.appendChild(strong);
  div.appendChild(span);
  return div;
}

function buildAdm1Tooltip(p) {
  const c = countryById(p.iso3);
  const uType = lang === "es" ? p.unit_type_es : p.unit_type_en;
  const div = document.createElement("div");
  const strong = document.createElement("strong");
  strong.textContent = `${c ? c.flag + " " : ""}${p.name} (${p.adm1_code})`;
  const span1 = document.createElement("span");
  span1.textContent = `${uType} · ${lang === "es" ? p.country_es : p.country_en}`;
  const span2 = document.createElement("span");
  span2.textContent = `${fmt(p.institutions_count, 0)} ${t("instLabel")} · ${fmt(p.works_count, 0)} ${t("worksLabel")} · ${fmt(p.cited_by_count, 0)} ${t("citedLabel")}`;
  div.appendChild(strong);
  div.appendChild(span1);
  div.appendChild(span2);
  return div;
}

function refreshAllTooltips() {
  Object.entries(countryLayers).forEach(([id, layer]) => {
    const c = countryById(id);
    if (c && layer.getTooltip()) layer.setTooltipContent(buildCountryTooltip(c));
  });
  Object.values(adm1Layers).forEach(layer => {
    if (layer.feature?.properties && layer.getTooltip()) {
      layer.setTooltipContent(buildAdm1Tooltip(layer.feature.properties));
    }
  });
}

function setMapLevel(level, fit = true) {
  mapLevel = level;
  if (!map) return;
  if (level === "adm1") {
    if (countryLayerGroup) map.removeLayer(countryLayerGroup);
    if (adm1LayerGroup) adm1LayerGroup.addTo(map);
    if (fit && adm1LayerGroup?.getLayers().length) {
      map.fitBounds(adm1LayerGroup.getBounds(), { padding: [22, 22] });
    }
  } else {
    if (adm1LayerGroup) map.removeLayer(adm1LayerGroup);
    if (countryLayerGroup) countryLayerGroup.addTo(map);
    if (profileMode === "adm1") profileMode = "country";
    if (fit && countryLayerGroup?.getLayers().length) {
      map.fitBounds(countryLayerGroup.getBounds(), { padding: [22, 22] });
    }
  }
  updateMapChrome();
  renderProfile();
}

function buildInstitutionPopup(inst) {
  const div = document.createElement("div");
  div.className = "inst-popup";
  const strong = document.createElement("strong");
  strong.textContent = inst.name;
  div.appendChild(strong);

  const typeLabel = INST_TYPE_LABELS[lang][inst.type] || inst.type;
  const small = document.createElement("small");
  small.textContent = `${typeLabel} · ${inst.adm1_name || inst.country_iso3}${inst.city ? " · " + inst.city : ""}`;
  div.appendChild(small);

  const p = document.createElement("p");
  p.textContent = `${fmt(inst.works_count, 0)} ${t("worksLabel")} · ${fmt(inst.cited_by_count, 0)} ${t("citedLabel")}`;
  div.appendChild(p);

  const links = document.createElement("div");
  links.className = "popup-links";
  [
    [inst.openalex_id, "OpenAlex ↗"],
    [inst.ror, "ROR ↗"],
    [inst.homepage_url, "Web ↗"]
  ].forEach(([raw, label]) => {
    const href = safeUrl(raw);
    if (href) {
      const a = document.createElement("a");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = label;
      links.appendChild(a);
    }
  });
  if (links.childNodes.length) div.appendChild(links);
  return div;
}

function populateMapLayers() {
  if (!map || !window.L) return;

  if (adm0Geo) {
    countryLayerGroup.clearLayers();
    countryLayers = {};
    const wanted = new Set(COUNTRIES.map(c => c.id));
    const extractId = f => {
      const p = f.properties || {};
      return p.iso3 || p["ISO3166-1-Alpha-3"] || p.ISO_A3 || p.ADM0_A3;
    };
    L.geoJSON(
      (adm0Geo.features || []).filter(f => wanted.has(extractId(f))),
      {
        style: f => countryStyle(extractId(f)),
        onEachFeature: (f, layer) => {
          const id = extractId(f);
          countryLayers[id] = layer;
          const c = countryById(id);
          if (c) {
            layer.bindTooltip(buildCountryTooltip(c), { sticky: true, className: "atlas-tooltip" });
            layer.on("click", () => selectCountry(id, true));
            layer.on("mouseover", () => {
              if (id !== selected) layer.setStyle({ weight: 1.8, fillOpacity: 0.56 });
            });
            layer.on("mouseout", () => layer.setStyle(countryStyle(id)));
          }
        }
      }
    ).addTo(countryLayerGroup);
  }

  if (adm1Geo) {
    adm1LayerGroup.clearLayers();
    adm1Layers = {};
    L.geoJSON(adm1Geo.features || [], {
      style: f => adm1Style(f.properties || {}),
      onEachFeature: (f, layer) => {
        const p = f.properties || {};
        adm1Layers[p.adm1_code] = layer;
        layer.bindTooltip(buildAdm1Tooltip(p), { sticky: true, className: "atlas-tooltip" });
        layer.on("click", () => selectAdm1(p.adm1_code, true, false));
        layer.on("mouseover", () => {
          if (p.adm1_code !== selectedAdm1) layer.setStyle({ weight: 1.8, color: "#9af0dc" });
        });
        layer.on("mouseout", () => layer.setStyle(adm1Style(p)));
      }
    }).addTo(adm1LayerGroup);
  }

  instLayerGroup.clearLayers();
  institutions
    .filter(i => i.latitude !== null && i.longitude !== null && i.match_method !== "unmatched")
    .forEach(inst => {
      const r = Math.max(3.5, Math.min(13, 2.5 + Math.log10((inst.works_count || 0) + 1) * 2.2));
      const color = INST_TYPE_COLORS[inst.type] || INST_TYPE_COLORS.other;
      L.circleMarker([inst.latitude, inst.longitude], {
        radius: r,
        color: "#061521",
        weight: 1,
        fillColor: color,
        fillOpacity: 0.85
      })
        .bindPopup(buildInstitutionPopup(inst))
        .bindTooltip(`${inst.name} (${fmt(inst.works_count, 0)} ${t("worksLabel")})`, {
          className: "atlas-tooltip"
        })
        .addTo(instLayerGroup);
    });

  if (mapLevel === "countries") {
    countryLayerGroup.addTo(map);
    if (countryLayerGroup.getBounds().isValid()) {
      map.fitBounds(countryLayerGroup.getBounds(), { padding: [22, 22] });
    }
  } else {
    adm1LayerGroup.addTo(map);
  }
  if (showInstitutions) instLayerGroup.addTo(map);
  mapLoaded = true;
  updateMapChrome();
}

function initMap() {
  if (!window.L) {
    $("mapStatus").textContent = t("mapFailed");
    return;
  }
  map = L.map("map", { zoomControl: true, scrollWheelZoom: false }).setView([13.2, -85.4], 5);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png", {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: "abcd",
    maxZoom: 19
  }).addTo(map);

  countryLayerGroup = L.featureGroup();
  adm1LayerGroup = L.featureGroup();
  instLayerGroup = L.featureGroup();
}

/* Subnational table & filters */
function buildAdm1CountryFilter() {
  const sel = $("adm1CountryFilter");
  if (!sel) return;
  const prev = sel.value || "ALL";
  sel.textContent = "";
  const allOpt = document.createElement("option");
  allOpt.value = "ALL";
  allOpt.textContent = t("allCountriesOpt");
  sel.appendChild(allOpt);
  COUNTRIES.forEach(c => {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = `${c.flag} ${countryName(c)}`;
    sel.appendChild(o);
  });
  sel.value = [...sel.options].some(o => o.value === prev) ? prev : "ALL";
}

function getFilteredAdm1() {
  const query = ($("adm1Search").value || "").trim().toLowerCase();
  const cFilter = $("adm1CountryFilter").value || "ALL";
  const sortBy = $("adm1Sort").value || "works_count";

  const rows = adm1Summary.filter(r => {
    if (cFilter !== "ALL" && r.iso3 !== cFilter) return false;
    if (!query) return true;
    if (
      r.name.toLowerCase().includes(query) ||
      r.adm1_code.toLowerCase().includes(query) ||
      r.country_es.toLowerCase().includes(query) ||
      r.country_en.toLowerCase().includes(query)
    ) {
      return true;
    }
    if ((r.top_institutions || []).some(it => String(it.name || "").toLowerCase().includes(query))) {
      return true;
    }
    return institutions.some(
      it => it.adm1_code === r.adm1_code && String(it.name || "").toLowerCase().includes(query)
    );
  });

  rows.sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name, lang === "es" ? "es" : "en");
    return (Number(b[sortBy] || 0) - Number(a[sortBy] || 0)) || a.name.localeCompare(b.name);
  });
  return rows;
}

function renderSubnationalTable() {
  const tbody = $("adm1Table")?.querySelector("tbody");
  if (!tbody) return;
  tbody.textContent = "";
  const rows = getFilteredAdm1();
  const totalInst = rows.reduce((acc, r) => acc + (r.institutions_count || 0), 0);
  const totalWorks = rows.reduce((acc, r) => acc + (r.works_count || 0), 0);
  const withInst = rows.filter(r => r.institutions_count > 0).length;

  $("subnationalMeta").textContent =
    lang === "es"
      ? `${rows.length} regiones ADM1 mostradas (${withInst} con instituciones OpenAlex) · ${fmt(totalInst, 0)} instituciones · ${fmt(totalWorks, 0)} publicaciones`
      : `${rows.length} ADM1 regions shown (${withInst} with OpenAlex institutions) · ${fmt(totalInst, 0)} institutions · ${fmt(totalWorks, 0)} publications`;

  rows.forEach(r => {
    const tr = document.createElement("tr");
    if (r.adm1_code === selectedAdm1) tr.classList.add("active");
    tr.tabIndex = 0;
    const c = countryById(r.iso3);
    const cells = [
      ["code-cell", r.adm1_code],
      ["", r.name],
      ["", `${c ? c.flag + " " : ""}${lang === "es" ? r.country_es : r.country_en}`],
      ["", lang === "es" ? r.unit_type_es : r.unit_type_en],
      [`num${r.institutions_count === 0 ? " zero" : ""}`, fmt(r.institutions_count, 0)],
      [`num${r.education_count === 0 ? " zero" : ""}`, fmt(r.education_count, 0)],
      [`num${r.works_count === 0 ? " zero" : ""}`, fmt(r.works_count, 0)],
      [`num${r.cited_by_count === 0 ? " zero" : ""}`, fmt(r.cited_by_count, 0)],
      ["source-cell", r.source || "geoBoundaries"]
    ];
    cells.forEach(([cls, val]) => {
      const td = document.createElement("td");
      if (cls) td.className = cls;
      td.textContent = val;
      tr.appendChild(td);
    });
    const activate = () => selectAdm1(r.adm1_code, true, true);
    tr.addEventListener("click", activate);
    tr.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
    tbody.appendChild(tr);
  });

  const joinStats = instMeta?.summary?.spatial_join;
  if (joinStats) {
    $("adm1AuditNote").textContent =
      lang === "es"
        ? `Auditoría espacial OpenAlex: ${joinStats.within} dentro de polígono ADM1 · ${joinStats.coastal_nearest} ajuste costero · ${joinStats.unmatched} excluidas por coordenadas anómalas en origen (fuera del país declarado).`
        : `OpenAlex spatial audit: ${joinStats.within} strictly inside ADM1 polygon · ${joinStats.coastal_nearest} coastal nearest · ${joinStats.unmatched} excluded due to upstream out-of-country coordinates.`;
  }
}

/* Indicators dashboard */
function buildIndicatorControls() {
  const sel = $("indicatorSelect");
  sel.textContent = "";
  INDICATORS.forEach(ind => {
    const o = document.createElement("option");
    o.value = ind.id;
    o.textContent = ind.name[lang];
    sel.appendChild(o);
  });
  sel.value = selectedIndicator;
  sel.onchange = () => {
    selectedIndicator = sel.value;
    rebuildYearSelect();
    renderProfile();
    renderChart();
    renderIndicatorList();
    refreshAllTooltips();
  };

  rebuildYearSelect();
  renderIndicatorList();
  updateChartModeUI();
}

function rebuildYearSelect() {
  const ySel = $("yearSelect");
  const years = new Set();
  COUNTRIES.forEach(c => {
    getObservations(c.id, selectedIndicator).forEach(o => {
      if (o && o.value !== null && o.value !== undefined) years.add(o.year);
    });
  });
  const sortedYears = [...years].sort((a, b) => b - a);
  if (selectedYear !== "latest" && !sortedYears.includes(Number(selectedYear))) {
    selectedYear = "latest";
  }

  ySel.textContent = "";
  const latestOpt = document.createElement("option");
  latestOpt.value = "latest";
  latestOpt.textContent = t("latestOption");
  ySel.appendChild(latestOpt);

  sortedYears.forEach(y => {
    const o = document.createElement("option");
    o.value = String(y);
    o.textContent = String(y);
    ySel.appendChild(o);
  });
  ySel.value = selectedYear;
  ySel.onchange = () => {
    selectedYear = ySel.value;
    renderChart();
    refreshAllTooltips();
  };
}

function updateChartModeUI() {
  const isCompare = chartMode === "comparison";
  $("modeCompare").classList.toggle("active", isCompare);
  $("modeCompare").setAttribute("aria-pressed", String(isCompare));
  $("modeSeries").classList.toggle("active", !isCompare);
  $("modeSeries").setAttribute("aria-pressed", String(!isCompare));
  $("yearField").classList.toggle("hidden", !isCompare);
  $("chartTag").textContent = isCompare ? t("countryComparison") : t("historicalSeries");
}

function renderIndicatorList() {
  $("indicatorCount").textContent = String(INDICATORS.length).padStart(2, "0");
  const list = $("indicatorList");
  list.textContent = "";
  INDICATORS.forEach((ind, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "indicator-item" + (ind.id === selectedIndicator ? " active" : "");
    btn.setAttribute("aria-pressed", String(ind.id === selectedIndicator));

    const num = document.createElement("span");
    num.className = "indicator-num";
    num.textContent = String(i + 1).padStart(2, "0");

    const body = document.createElement("span");
    body.className = "indicator-item-body";
    const strong = document.createElement("strong");
    strong.textContent = ind.name[lang];
    const small = document.createElement("small");
    small.textContent = `${ind.source} · ${ind.id}`;
    const badge = document.createElement("span");
    badge.className = `dim-badge ${ind.category}`;
    badge.textContent = DIM_LABELS[lang][ind.category] || ind.category;

    body.appendChild(strong);
    body.appendChild(small);
    body.appendChild(badge);
    btn.appendChild(num);
    btn.appendChild(body);
    btn.addEventListener("click", () => {
      selectedIndicator = ind.id;
      buildIndicatorControls();
      renderProfile();
      renderChart();
      refreshAllTooltips();
    });
    list.appendChild(btn);
  });
}

function renderChartValuesGrid(ind, vals) {
  const grid = $("chartTable");
  grid.textContent = "";
  COUNTRIES.forEach((c, i) => {
    const obs = vals[i];
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className =
      "chart-val-chip" +
      (c.id === selected ? " active" : "") +
      (obs ? "" : " missing");
    chip.title = `${countryName(c)}: ${obs ? fmt(obs.value) + " " + ind.unit[lang] + " (" + obs.year + ")" : t("noDataLong")}`;

    const code = document.createElement("span");
    code.className = "cv-code";
    code.textContent = `${c.flag} ${c.id}`;
    const val = document.createElement("span");
    val.className = "cv-val";
    val.textContent = obs ? fmtCompact(obs.value) : t("noData");
    const yr = document.createElement("span");
    yr.className = "cv-year";
    yr.textContent = obs ? String(obs.year) : "—";

    chip.appendChild(code);
    chip.appendChild(val);
    chip.appendChild(yr);
    chip.addEventListener("click", () => selectCountry(c.id, false));
    grid.appendChild(chip);
  });
}

function renderChart() {
  if (!window.Chart) return;
  const ind = getIndicatorMeta(selectedIndicator);
  $("chartTitle").textContent = ind.name[lang];
  $("chartUnit").textContent = `${ind.unit[lang]} · ${ind.id}`;
  updateChartModeUI();

  const ctx = $("comparisonChart").getContext("2d");
  if (chart) chart.destroy();

  const latestVals = COUNTRIES.map(c => getValueForSelection(c.id, ind.id, selectedYear));
  renderChartValuesGrid(ind, latestVals);

  if (chartMode === "comparison") {
    const labels = COUNTRIES.map(countryName);
    const data = latestVals.map(o => (o ? Number(o.value) : null));
    const observedYears = [...new Set(latestVals.filter(Boolean).map(o => o.year))].sort();

    chart = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            data,
            label: ind.name[lang],
            backgroundColor: COUNTRIES.map(c =>
              c.id === selected ? "#50d3d0" : "rgba(78, 151, 166, 0.52)"
            ),
            borderColor: COUNTRIES.map(c => (c.id === selected ? "#a5f3e6" : "#5795a5")),
            borderWidth: 1,
            borderRadius: 3,
            maxBarThickness: 42
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        onClick: (_evt, elements) => {
          if (elements && elements.length) selectCountry(COUNTRIES[elements[0].index].id, false);
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#061521",
            borderColor: "#31576a",
            borderWidth: 1,
            titleColor: "#eaf3f7",
            bodyColor: "#bfd3dd",
            padding: 10,
            callbacks: {
              label: c => {
                const o = latestVals[c.dataIndex];
                if (!o) return t("noDataLong");
                return `${fmt(o.value)} ${ind.unit[lang]} (${o.year})`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#a5bac6", font: { family: "DM Sans", size: 11 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: "rgba(150, 185, 201, 0.12)" },
            ticks: {
              color: "#8fa8b6",
              font: { family: "DM Mono", size: 10 },
              callback: value => fmtCompact(value)
            }
          }
        }
      }
    });

    const n = data.filter(v => v !== null).length;
    if (!n) {
      $("chartNote").textContent = t("noObservations");
    } else {
      let note =
        lang === "es"
          ? `${n}/${COUNTRIES.length} países con observaciones para esta selección. Los faltantes no equivalen a cero.`
          : `${n}/${COUNTRIES.length} countries have observations for this selection. Missing values are not zero.`;
      if (selectedYear === "latest" && observedYears.length > 1) {
        note += ` ${t("diffYearsNote")} (${observedYears[0]}–${observedYears[observedYears.length - 1]}).`;
      } else if (observedYears.length === 1) {
        note += ` (${lang === "es" ? "Año" : "Year"}: ${observedYears[0]})`;
      }
      $("chartNote").textContent = note;
    }
  } else {
    const yearSet = new Set();
    COUNTRIES.forEach(c => {
      getObservations(c.id, ind.id).forEach(o => {
        if (o && o.year !== undefined) yearSet.add(o.year);
      });
    });
    const allYears = [...yearSet].sort((a, b) => a - b);

    const datasets = COUNTRIES.map(c => {
      const obsMap = new Map(getObservations(c.id, ind.id).map(o => [o.year, o.value]));
      const isSel = c.id === selected;
      const color = SERIES_COLORS[c.id] || "#50d3d0";
      return {
        label: countryName(c),
        data: allYears.map(y => (obsMap.has(y) ? obsMap.get(y) : null)),
        borderColor: isSel ? "#50d3d0" : color,
        backgroundColor: isSel ? "#50d3d0" : color,
        borderWidth: isSel ? 3 : 1.5,
        borderDash: isSel ? [] : [4, 3],
        pointRadius: isSel ? 3.5 : 2,
        pointHoverRadius: 5,
        tension: 0.15,
        spanGaps: false,
        order: isSel ? 1 : 2
      };
    });

    chart = new Chart(ctx, {
      type: "line",
      data: { labels: allYears.map(String), datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            labels: {
              color: "#b7ccd6",
              boxWidth: 12,
              boxHeight: 2,
              font: { family: "DM Sans", size: 10.5 }
            }
          },
          tooltip: {
            backgroundColor: "#061521",
            borderColor: "#31576a",
            borderWidth: 1,
            titleColor: "#eaf3f7",
            bodyColor: "#bfd3dd",
            padding: 10,
            callbacks: {
              label: c =>
                c.raw === null || c.raw === undefined
                  ? `${c.dataset.label}: ${t("noData")}`
                  : `${c.dataset.label}: ${fmt(c.raw)} ${ind.unit[lang]}`
            }
          }
        },
        scales: {
          x: {
            grid: { color: "rgba(150, 185, 201, 0.08)" },
            ticks: { color: "#a5bac6", font: { family: "DM Mono", size: 10 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: "rgba(150, 185, 201, 0.12)" },
            ticks: {
              color: "#8fa8b6",
              font: { family: "DM Mono", size: 10 },
              callback: value => fmtCompact(value)
            }
          }
        }
      }
    });
    $("chartNote").textContent = t("seriesNote");
  }
}

function renderCoverageMatrix() {
  const table = $("coverageTable");
  if (!table) return;
  const thead = table.querySelector("thead");
  const tbody = table.querySelector("tbody");
  thead.textContent = "";
  tbody.textContent = "";

  const headRow = document.createElement("tr");
  const thCountry = document.createElement("th");
  thCountry.className = "row-head";
  thCountry.textContent = t("countryCol");
  headRow.appendChild(thCountry);

  INDICATORS.forEach(ind => {
    const th = document.createElement("th");
    th.textContent = ind.name[lang];
    th.title = `${ind.id} (${ind.source})`;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);

  COUNTRIES.forEach(c => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = `${c.flag} ${countryName(c)}`;
    tr.appendChild(th);

    INDICATORS.forEach(ind => {
      const td = document.createElement("td");
      const entry = getIndicatorEntry(c.id, ind.id);
      const valid = getObservations(c.id, ind.id).filter(
        o => o && o.value !== null && o.value !== undefined
      );
      const n = valid.length;
      td.className =
        entry?.error && n === 0
          ? "cov-error"
          : n >= 12
          ? "cov-high"
          : n >= 6
          ? "cov-mid"
          : n >= 1
          ? "cov-low"
          : "cov-none";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cov-cell-btn";
      const main = document.createElement("strong");
      const sub = document.createElement("small");
      if (n > 0) {
        const yrs = valid.map(o => o.year);
        const minY = Math.min(...yrs);
        const maxY = Math.max(...yrs);
        main.textContent = `${n} ${t("obsUnit")}`;
        sub.textContent = minY === maxY ? String(minY) : `${minY}–${maxY}`;
      } else {
        main.textContent = t("noData");
        sub.textContent = entry?.error ? "error" : "—";
      }
      btn.appendChild(main);
      btn.appendChild(sub);
      btn.addEventListener("click", () => {
        selected = c.id;
        profileMode = "country";
        selectedIndicator = ind.id;
        selectedYear = "latest";
        buildIndicatorControls();
        renderProfile();
        renderChart();
        refreshAllTooltips();
        $("indicators").scrollIntoView({ behavior: "smooth" });
      });
      td.appendChild(btn);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

/* CSV exports (UTF-8 BOM for Excel) */
function csvEscape(value) {
  const s = value === null || value === undefined ? "" : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function downloadCsv(filename, header, rows) {
  const lines = [header.join(",")];
  rows.forEach(r => lines.push(r.map(csvEscape).join(",")));
  const blob = new Blob(["\uFEFF" + lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportCurrentIndicatorCsv() {
  const ind = getIndicatorMeta(selectedIndicator);
  const rows = [];
  COUNTRIES.forEach(c => {
    getObservations(c.id, ind.id)
      .slice()
      .sort((a, b) => a.year - b.year)
      .forEach(o => {
        rows.push([
          c.id,
          countryName(c),
          ind.id,
          ind.name[lang],
          o.year,
          o.value === null || o.value === undefined ? "" : o.value,
          ind.unit[lang],
          ind.source
        ]);
      });
  });
  downloadCsv(
    `atlas_ca_${ind.id.toLowerCase().replace(/\./g, "_")}.csv`,
    ["country_iso3", "country", "indicator_code", "indicator_name", "year", "value", "unit", "source"],
    rows
  );
}

function exportAdm1Csv() {
  const rows = getFilteredAdm1().map(r => [
    r.adm1_code,
    r.iso3,
    lang === "es" ? r.country_es : r.country_en,
    r.name,
    lang === "es" ? r.unit_type_es : r.unit_type_en,
    r.institutions_count,
    r.education_count,
    r.research_count,
    r.works_count,
    r.cited_by_count,
    r.source || "geoBoundaries",
    r.boundary_year || "",
    r.license || ""
  ]);
  downloadCsv(
    "atlas_ca_adm1_subnational.csv",
    ["adm1_code", "iso3", "country", "name", "type", "institutions_count", "education_count", "research_count", "works_count", "cited_by_count", "boundary_source", "boundary_year", "license"],
    rows
  );
}

function exportInstitutionsCsv() {
  const cFilter = $("adm1CountryFilter").value || "ALL";
  const rows = institutions
    .filter(i => cFilter === "ALL" || i.country_iso3 === cFilter)
    .map(i => [
      i.openalex_id,
      i.ror || "",
      i.name,
      i.type,
      i.country_iso3,
      i.adm1_code || "",
      i.adm1_name || "",
      i.city || "",
      i.latitude ?? "",
      i.longitude ?? "",
      i.works_count,
      i.cited_by_count,
      i.homepage_url || "",
      i.match_method
    ]);
  downloadCsv(
    "atlas_ca_institutions_openalex.csv",
    ["openalex_id", "ror", "name", "type", "country_iso3", "adm1_code", "adm1_name", "city", "latitude", "longitude", "works_count", "cited_by_count", "homepage_url", "match_method"],
    rows
  );
}

/* Loaders (static GitHub Pages default + optional zero-auth PostgREST/PostGIS mode) */
async function fetchJsonOk(url) {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

async function loadFromPostgis(apiBase) {
  const [indBundle, countriesRows, cGeo, aGeo, instRows, aSummary] = await Promise.all([
    fetchJsonOk(`${apiBase}/rpc/indicators_bundle`),
    fetchJsonOk(`${apiBase}/countries`),
    fetchJsonOk(`${apiBase}/rpc/countries_geojson`),
    fetchJsonOk(`${apiBase}/rpc/admin_regions_geojson`),
    fetchJsonOk(`${apiBase}/institutions`),
    fetchJsonOk(`${apiBase}/admin_region_summary`)
  ]);

  const byId = new Map(DEFAULT_COUNTRIES.map(c => [c.id, c]));
  COUNTRIES = countriesRows.map(c => {
    const def = byId.get(c.iso3) || { flag: "🏳️", center: [13.2, -85.4] };
    return {
      id: c.iso3,
      name: c.name_en,
      es: c.name_es,
      flag: c.flag_emoji || def.flag,
      center: def.center
    };
  });

  dataset = indBundle;
  datasetLoaded = true;
  datasetError = false;
  adm0Geo = cGeo;
  adm1Geo = aGeo;
  adm1Summary = aSummary;
  institutions = instRows;
  instMeta = { summary: { total_institutions: instRows.length } };
  activeBackend = "postgis";
}

async function loadStaticData(isManual = false) {
  const bust = isManual ? `?t=${Date.now()}` : "";
  const [countriesRes, indRes, adm0Res, adm1Res, summaryRes, instRes] = await Promise.allSettled([
    fetchJsonOk(`data/countries.json${bust}`),
    fetchJsonOk(`data/indicators.json${bust}`),
    fetchJsonOk(`data/central_america.geojson${bust}`),
    fetchJsonOk(`data/subnational_adm1.geojson${bust}`),
    fetchJsonOk(`data/subnational_summary.json${bust}`),
    fetchJsonOk(`data/institutions.json${bust}`)
  ]);

  if (countriesRes.status === "fulfilled" && Array.isArray(countriesRes.value)) {
    const byId = new Map(DEFAULT_COUNTRIES.map(c => [c.id, c]));
    COUNTRIES = countriesRes.value.map(item => {
      const def = byId.get(item.iso3) || { flag: "🏳️", center: [13.2, -85.4] };
      return {
        id: item.iso3,
        name: item.name_en || def.name || item.iso3,
        es: item.name_es || def.es || item.iso3,
        flag: def.flag,
        center: def.center
      };
    });
  }

  if (indRes.status === "fulfilled") {
    dataset = indRes.value;
    datasetLoaded = true;
    datasetError = false;
  } else {
    dataset = { metadata: {}, countries: {} };
    datasetLoaded = false;
    datasetError = true;
  }

  if (adm0Res.status === "fulfilled") adm0Geo = adm0Res.value;
  if (adm1Res.status === "fulfilled") adm1Geo = adm1Res.value;
  if (summaryRes.status === "fulfilled") {
    adm1Meta = summaryRes.value.metadata || {};
    adm1Summary = summaryRes.value.regions || [];
  } else if (adm1Geo?.features) {
    adm1Summary = adm1Geo.features.map(f => ({ ...f.properties, top_institutions: [] }));
  }
  if (instRes.status === "fulfilled") {
    instMeta = instRes.value.metadata || {};
    institutions = instRes.value.institutions || [];
  }
  activeBackend = "static";
}

async function loadAll(isManual = false) {
  const refreshBtn = $("refreshData");
  if (isManual) {
    refreshBtn.disabled = true;
    refreshBtn.classList.add("loading");
  }
  try {
    if (requestedApi) {
      try {
        await loadFromPostgis(requestedApi);
      } catch (_err) {
        await loadStaticData(isManual);
      }
    } else {
      await loadStaticData(isManual);
    }
  } finally {
    if (isManual) {
      refreshBtn.disabled = false;
      refreshBtn.classList.remove("loading");
    }
  }

  updateDataStatus();
  buildCountrySelector();
  buildAdm1CountryFilter();
  buildIndicatorControls();
  populateMapLayers();
  renderProfile();
  renderChart();
  renderCoverageMatrix();
  renderSubnationalTable();
  renderChoroplethLegend();
}

/* Events */
$("langToggle").addEventListener("click", () => {
  lang = lang === "es" ? "en" : "es";
  applyLanguage();
});

$("menuToggle").addEventListener("click", () => {
  const nav = $("mainNav");
  const open = nav.classList.toggle("open");
  $("menuToggle").setAttribute("aria-expanded", String(open));
  updateMenuAria();
});

$("mainNav").querySelectorAll("a").forEach(a => {
  a.addEventListener("click", () => {
    $("mainNav").classList.remove("open");
    $("menuToggle").setAttribute("aria-expanded", "false");
    updateMenuAria();
  });
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("mainNav").classList.contains("open")) {
    $("mainNav").classList.remove("open");
    $("menuToggle").setAttribute("aria-expanded", "false");
    updateMenuAria();
  }
});

$("layerCountries").addEventListener("click", () => setMapLevel("countries", true));
$("layerAdm1").addEventListener("click", () => setMapLevel("adm1", true));
$("toggleInstitutions").addEventListener("click", () => {
  showInstitutions = !showInstitutions;
  if (map && instLayerGroup) {
    if (showInstitutions) instLayerGroup.addTo(map);
    else map.removeLayer(instLayerGroup);
  }
  updateMapChrome();
});
$("adm1MetricSelect").addEventListener("change", e => {
  adm1Metric = e.target.value;
  renderChoroplethLegend();
  updateMapStyles();
});
$("resetMap").addEventListener("click", resetMapView);

$("countryDetails").addEventListener("click", () => $("indicators").scrollIntoView({ behavior: "smooth" }));
$("countryOpenAdm1").addEventListener("click", () => {
  setMapLevel("adm1", false);
  $("adm1CountryFilter").value = selected;
  renderSubnationalTable();
  if (countryLayers[selected] && map) {
    map.fitBounds(countryLayers[selected].getBounds(), { padding: [30, 30], maxZoom: 8 });
  }
});
$("backToCountryBtn").addEventListener("click", () => {
  profileMode = "country";
  renderProfile();
});

$("adm1Search").addEventListener("input", renderSubnationalTable);
$("adm1CountryFilter").addEventListener("change", renderSubnationalTable);
$("adm1Sort").addEventListener("change", renderSubnationalTable);
$("exportAdm1Csv").addEventListener("click", exportAdm1Csv);
$("exportInstCsv").addEventListener("click", exportInstitutionsCsv);

$("modeCompare").addEventListener("click", () => {
  if (chartMode !== "comparison") {
    chartMode = "comparison";
    renderChart();
  }
});
$("modeSeries").addEventListener("click", () => {
  if (chartMode !== "series") {
    chartMode = "series";
    renderChart();
  }
});

$("exportCsv").addEventListener("click", exportCurrentIndicatorCsv);
$("refreshData").addEventListener("click", () => loadAll(true));
$("yearNow").textContent = String(new Date().getFullYear());

(function bootstrap() {
  applyLanguage();
  initMap();
  loadAll(false);
})();
