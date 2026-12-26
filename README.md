# Atlas of Innovation — Central America
<img width="1165" height="581" alt="preview" src="https://github.com/user-attachments/assets/ce20c49f-1cf7-4980-b35e-161a15ba0045" />


# Atlas de Innovación — América Central

Bilingual, open-source regional atlas for exploring science, technology, research institutions, and territorial development across all **7 Central American countries** and **97 ADM1 subnational territories** (departments, provinces, districts, comarcas).

**100 % free, open-source, zero API keys, zero registrations, zero paid tiers.**

## Component status

| Componente / Component | Estado / Status | Detalle / Details |
|---|---|---|
| Portal bilingüe español/inglés | Implementado | ES / EN completo (89+ claves `data-i18n`, menú móvil, teclado) |
| Mapa interactivo de 7 países (ADM0) | Implementado | Natural Earth 1:50m local (~20 KB) con tooltips dinámicos |
| Datos departamentales (ADM1, 97 regiones) | Implementado | geoBoundaries `gbOpen` + Natural Earth 1:10m (NIC 17/17) + 333 instituciones OpenAlex (CC0) |
| Fichas territoriales (país y ADM1) | Implementado | 7 indicadores nacionales BM + top instituciones verificadas por departamento |
| Gráficos comparativos y serie histórica | Implementado | Barras por país, serie 2010+ sin interpolar, CSV UTF-8 con BOM |
| Catálogo y auditoría de cobertura | Implementado | Matriz 7×7 transparente de vacíos reales del Banco Mundial |
| Conector API Banco Mundial | Implementado | Batch + paginación + reintentos + preservación de datos + escritura atómica |
| PostgreSQL / PostGIS + API abierta | Implementado | `docker-compose.yml` + PostGIS 16/3.4 + PostgREST anónimo + `pg_featureserv` (QGIS) + seed SQL idempotente |

## Zero-auth open data sources

Every API, boundary dataset, and infrastructure tool works **without API keys, tokens, or paid accounts**:

| Source / Platform | License | Auth required? | Role |
|---|---|---|---|
| **World Bank Indicators API v2** | CC BY 4.0 | No | 7 national innovation/development indicators (45/49 series, 605 obs.) |
| **geoBoundaries (`gbOpen`)** | ODbL 1.0 / CC BY / CC BY-SA | No | Official ADM1 polygons (`BLZ`, `GTM`, `HND`, `SLV`, `CRI`, `PAN` incl. Panamá Oeste) |
| **Natural Earth 1:50m & 1:10m** | Public Domain | No | ADM0 country borders & complete ADM1 fallback for Nicaragua (17/17) |
| **OpenAlex Institutions API** | CC0 1.0 | No | 333 verified universities/research institutes with real coordinates, works & citations |
| **PostgreSQL 16 + PostGIS 3.4** | PostgreSQL / GPL | Local only | Normalized spatial database (`SRID 4326`, `GIST` indexes, `ST_Covers`) |
| **PostgREST** | MIT | None (`web_anon`) | Anonymous read-only REST & GeoJSON API |
| **pg_featureserv** | Apache 2.0 | None | OGC API - Features server for direct QGIS connection |

## Honest data policy

- National World Bank indicators are **never** downscaled or copied to provinces/departments.
- ADM1 metrics strictly count **OpenAlex-indexed institutions** physically located inside each territory (`328` strict point-in-polygon + `3` coastal nearest + `2` excluded due to out-of-country upstream coordinates in OpenAlex).
- Missing World Bank observations remain `null` in JSON/SQL, `"Sin dato" / "No data"` in the UI, and empty cells in CSV exports.

## Quick start

### 1. Run static portal locally (GitHub Pages mode)

```bash
python -m http.server 8000
```

Open <http://localhost:8000>. Do not open `index.html` as `file://`.

### 2. Refresh all free open datasets (stdlib Python only, zero API keys)

```bash
python scripts/update_world_bank.py     # National indicators -> data/indicators.json
python scripts/update_subnational.py    # 97 ADM1 + 333 OpenAlex -> data/subnational_*.{geojson,json}, data/institutions.json
python scripts/build_postgis_seed.py    # Generates db/seed/003_seed_data.sql
```

### 3. Run PostgreSQL / PostGIS + PostgREST + QGIS stack (optional, free & local)

```bash
docker compose up -d
```

- PostGIS database: `localhost:5432` (`atlas_ca`)
- PostgREST anonymous read-only API: `http://localhost:3000`
- Connect the web portal to PostGIS live mode: `http://localhost:8000/?api=http://localhost:3000` (auto-falls back to static files if unavailable).
- Add OGC API Features for QGIS (`http://localhost:9000`):

```bash
docker compose --profile gis up -d
```

Without Docker, load directly with `psql`:

```bash
psql -d atlas_ca -f db/init/001_schema.sql
psql -d atlas_ca -f db/init/002_api_views.sql
psql -d atlas_ca -f db/seed/003_seed_data.sql
```

See [db/README.md](db/README.md) for all endpoints and QGIS setup.

## Project structure

```text
├── index.html                    # Bilingual static web portal
├── assets/
│   ├── app.js                    # ADM0/ADM1 map, OpenAlex layer, charts, CSV, PostGIS mode
│   └── styles.css                # Responsive editorial stylesheet
├── data/
│   ├── countries.json            # Single source of truth for the 7 ISO3 countries
│   ├── central_america.geojson   # ADM0 boundaries (Natural Earth 1:50m, ~20 KB)
│   ├── subnational_adm1.geojson  # 97 ADM1 polygons + OpenAlex aggregates (~210 KB)
│   ├── subnational_summary.json  # Tabular summary of 97 ADM1 territories
│   ├── institutions.json         # 333 verified OpenAlex institutions + spatial audit
│   └── indicators.json           # World Bank national series (605 non-null obs)
├── db/
│   ├── init/001_schema.sql       # PostgreSQL 16 + PostGIS 3.4 schema & functions
│   ├── init/002_api_views.sql    # Anonymous read-only API views & GeoJSON RPCs
│   ├── seed/003_seed_data.sql    # Idempotent generated SQL seed
│   └── README.md                 # PostGIS, PostgREST & QGIS guide
├── scripts/
│   ├── update_world_bank.py      # Resilient World Bank batch updater (stdlib only)
│   ├── update_subnational.py     # geoBoundaries + NE 1:10m + OpenAlex updater (stdlib only)
│   └── build_postgis_seed.py     # Pure-SQL seed builder & optional psycopg loader
├── docker-compose.yml            # Self-hosted PostGIS + PostgREST (+ optional GIS/web)
├── .env.example                  # Optional local DB port/password overrides
└── .github/workflows/pages.yml   # Validation + GitHub Pages deployment
```

## License

MIT for original source code. Third-party datasets retain their respective open licenses (CC BY 4.0, ODbL 1.0, CC BY-SA 2.0, CC0 1.0, Public Domain). See `LICENSE`.
