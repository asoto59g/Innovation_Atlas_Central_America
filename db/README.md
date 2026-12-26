# PostgreSQL / PostGIS + Open REST & OGC API

Esta fase implementa una infraestructura geoespacial **100 % libre, gratuita, de código abierto y sin claves API ni cuentas externas**:

| Componente | Licencia | Autenticación | Función |
|---|---|---|---|
| **PostgreSQL 16 + PostGIS 3.4** | PostgreSQL / GPL | Solo local | Base espacial (`SRID 4326`, índices `GIST`, áreas geodésicas y `ST_Covers`) |
| **PostgREST** | MIT | Ninguna (`web_anon` solo lectura) | API REST y GeoJSON en `http://localhost:3000` |
| **pg_featureserv** (perfil `gis`) | Apache 2.0 | Ninguna | Servidor **OGC API - Features** en `http://localhost:9000` para **QGIS** |
| **World Bank / geoBoundaries / Natural Earth / OpenAlex** | Abiertas / CC0 / ODbL / PD | Ninguna | Fuentes de datos actualizables con scripts Python stdlib |

## 1. Regenerar datos y semilla SQL

```bash
python scripts/update_world_bank.py     # Indicadores nacionales (Banco Mundial API v2)
python scripts/update_subnational.py    # 97 regiones ADM1 + 333 instituciones OpenAlex
python scripts/build_postgis_seed.py    # Genera db/seed/003_seed_data.sql
```

## 2. Levantar con Docker Compose

```bash
docker compose up -d
```

Esto inicializa automáticamente:
1. `db/init/001_schema.sql` — tablas normalizadas `atlas.*`, índices `GIST` y funciones `atlas.recompute_admin_areas()` / `atlas.assign_institutions_to_adm1()`.
2. `db/init/002_api_views.sql` — vistas de solo lectura `api.*`, rol anónimo `web_anon` y RPCs GeoJSON.
3. `db/seed/003_seed_data.sql` — países (7), regiones ADM1 (97), indicadores (7), observaciones (784 filas / 605 no nulas) e instituciones OpenAlex (333).

Con perfiles opcionales (QGIS + servidor web local):

```bash
docker compose --profile gis --profile web up -d
```

## 3. Cargar con `psql` (sin Docker)

Si ya tienes PostgreSQL + PostGIS instalado localmente (por ejemplo OSGeo4W o instalación nativa):

```bash
createdb atlas_ca
psql -d atlas_ca -f db/init/001_schema.sql
psql -d atlas_ca -f db/init/002_api_views.sql
psql -d atlas_ca -f db/seed/003_seed_data.sql
```

## 4. Endpoints públicos de PostgREST (sin token)

- `GET http://localhost:3000/countries`
- `GET http://localhost:3000/country_latest_indicators?country_iso3=eq.CRI`
- `GET http://localhost:3000/indicator_coverage`
- `GET http://localhost:3000/admin_region_summary?iso3=eq.NIC`
- `GET http://localhost:3000/institutions?country_iso3=eq.PAN&order=works_count.desc`
- `GET http://localhost:3000/data_sources`
- `GET http://localhost:3000/rpc/countries_geojson`
- `GET http://localhost:3000/rpc/admin_regions_geojson` (o `?p_iso3=CRI`)
- `GET http://localhost:3000/rpc/institutions_geojson` (o `?p_adm1_code=CR-SJ`)
- `GET http://localhost:3000/rpc/indicators_bundle`

## 5. Conectar el portal web en modo PostGIS en vivo

Por defecto el portal funciona como **sitio estático en GitHub Pages** leyendo `data/*.json` y `data/*.geojson`. Para consultar tu instancia local PostGIS/PostgREST:

```text
http://localhost:8000/?api=http://localhost:3000
```

O usa el selector **Fuente** en el panel de indicadores. Si la API local no responde, el portal vuelve automáticamente a los archivos estáticos sin perder funcionalidad.

## 6. Conectar en QGIS

Con `--profile gis` activo:
1. Abre **QGIS → Administrador de fuentes de datos → Vector / OGC API Features**.
2. Crea una conexión hacia `http://localhost:9000` (sin autenticación).
3. Carga las capas `atlas.countries`, `atlas.admin_regions` y `atlas.institutions`.
