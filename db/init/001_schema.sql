-- Atlas of Innovation - Central America
-- PostgreSQL 16 + PostGIS 3.4 schema (100% open-source, self-hosted, zero API keys)

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE SCHEMA IF NOT EXISTS atlas;
CREATE SCHEMA IF NOT EXISTS api;

-- 1. Open data sources catalog (all free, no-auth APIs)
CREATE TABLE IF NOT EXISTS atlas.data_sources (
    source_key    TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    url           TEXT NOT NULL,
    license       TEXT NOT NULL,
    requires_auth BOOLEAN NOT NULL DEFAULT FALSE,
    is_free       BOOLEAN NOT NULL DEFAULT TRUE,
    description   TEXT NOT NULL
);

-- 2. Countries (ADM0)
CREATE TABLE IF NOT EXISTS atlas.countries (
    iso3       CHAR(3) PRIMARY KEY,
    iso2       CHAR(2) NOT NULL UNIQUE,
    name_es    TEXT NOT NULL,
    name_en    TEXT NOT NULL,
    flag_emoji TEXT,
    geom       geometry(MultiPolygon, 4326),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_countries_geom
    ON atlas.countries USING GIST (geom);

-- 3. First-level administrative regions (ADM1: departamentos, provincias, distritos, comarcas)
CREATE TABLE IF NOT EXISTS atlas.admin_regions (
    adm1_code     TEXT PRIMARY KEY,
    shape_id      TEXT,
    country_iso3  CHAR(3) NOT NULL REFERENCES atlas.countries (iso3) ON DELETE CASCADE,
    name          TEXT NOT NULL,
    unit_type_es  TEXT NOT NULL,
    unit_type_en  TEXT NOT NULL,
    boundary_year INTEGER,
    license       TEXT,
    source        TEXT NOT NULL DEFAULT 'geoBoundaries (gbOpen)',
    area_km2      DOUBLE PRECISION,
    geom          geometry(MultiPolygon, 4326) NOT NULL,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_regions_country
    ON atlas.admin_regions (country_iso3);

CREATE INDEX IF NOT EXISTS idx_admin_regions_geom
    ON atlas.admin_regions USING GIST (geom);

-- 4. National indicator catalog
CREATE TABLE IF NOT EXISTS atlas.indicators (
    code                TEXT PRIMARY KEY,
    name_en             TEXT NOT NULL,
    name_es             TEXT NOT NULL,
    unit_en             TEXT NOT NULL,
    unit_es             TEXT NOT NULL,
    dimension           TEXT NOT NULL,
    source              TEXT NOT NULL,
    source_last_updated DATE
);

-- 5. Indicator observations (missing values remain NULL, never replaced by zero)
CREATE TABLE IF NOT EXISTS atlas.indicator_observations (
    id             BIGSERIAL PRIMARY KEY,
    country_iso3   CHAR(3) NOT NULL REFERENCES atlas.countries (iso3) ON DELETE CASCADE,
    indicator_code TEXT NOT NULL REFERENCES atlas.indicators (code) ON DELETE CASCADE,
    year           INTEGER NOT NULL CHECK (year BETWEEN 1950 AND 2100),
    value          DOUBLE PRECISION,
    error_note     TEXT,
    UNIQUE (country_iso3, indicator_code, year)
);

CREATE INDEX IF NOT EXISTS idx_obs_lookup
    ON atlas.indicator_observations (indicator_code, country_iso3, year DESC);

-- 6. Verified research & innovation institutions (OpenAlex CC0, real coordinates)
CREATE TABLE IF NOT EXISTS atlas.institutions (
    openalex_id    TEXT PRIMARY KEY,
    ror            TEXT,
    name           TEXT NOT NULL,
    acronyms       TEXT[] NOT NULL DEFAULT '{}',
    inst_type      TEXT NOT NULL DEFAULT 'other',
    country_iso3   CHAR(3) NOT NULL REFERENCES atlas.countries (iso3) ON DELETE CASCADE,
    adm1_code      TEXT REFERENCES atlas.admin_regions (adm1_code) ON DELETE SET NULL,
    city           TEXT,
    works_count    INTEGER NOT NULL DEFAULT 0 CHECK (works_count >= 0),
    cited_by_count INTEGER NOT NULL DEFAULT 0 CHECK (cited_by_count >= 0),
    h_index        INTEGER,
    i10_index      INTEGER,
    homepage_url   TEXT,
    top_topics     JSONB NOT NULL DEFAULT '[]'::jsonb,
    match_method   TEXT NOT NULL DEFAULT 'unmatched',
    updated_date   DATE,
    geom           geometry(Point, 4326)
);

CREATE INDEX IF NOT EXISTS idx_institutions_country
    ON atlas.institutions (country_iso3);

CREATE INDEX IF NOT EXISTS idx_institutions_adm1
    ON atlas.institutions (adm1_code);

CREATE INDEX IF NOT EXISTS idx_institutions_geom
    ON atlas.institutions USING GIST (geom);

CREATE INDEX IF NOT EXISTS idx_institutions_works
    ON atlas.institutions (works_count DESC);

-- 7. Data ingestion audit log
CREATE TABLE IF NOT EXISTS atlas.ingestion_runs (
    id             BIGSERIAL PRIMARY KEY,
    source_key     TEXT REFERENCES atlas.data_sources (source_key) ON DELETE SET NULL,
    run_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    records_loaded INTEGER NOT NULL DEFAULT 0,
    notes          TEXT
);

-- Utility: compute geodesic area in km2 for all ADM1 polygons
CREATE OR REPLACE FUNCTION atlas.recompute_admin_areas()
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_updated INTEGER;
BEGIN
    UPDATE atlas.admin_regions
    SET area_km2 = ROUND((ST_Area(geom::geography) / 1000000.0)::numeric, 2)::double precision,
        updated_at = NOW()
    WHERE geom IS NOT NULL;
    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN v_updated;
END;
$$;

-- Utility: spatial join in PostGIS assigning institutions to ADM1 polygons
CREATE OR REPLACE FUNCTION atlas.assign_institutions_to_adm1(coastal_deg DOUBLE PRECISION DEFAULT 0.12)
RETURNS TABLE (method TEXT, assigned_count BIGINT)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Strict containment inside same-country ADM1 polygon (preserves accurate pre-joined rows)
    UPDATE atlas.institutions i
    SET adm1_code = a.adm1_code,
        match_method = 'within'
    FROM atlas.admin_regions a
    WHERE i.geom IS NOT NULL
      AND i.adm1_code IS NULL
      AND a.country_iso3 = i.country_iso3
      AND ST_Covers(a.geom, i.geom);

    -- Nearest ADM1 within tiny coastal tolerance for shoreline/island coordinates
    WITH unmatched AS (
        SELECT i.openalex_id, i.country_iso3, i.geom
        FROM atlas.institutions i
        WHERE i.geom IS NOT NULL
          AND i.adm1_code IS NULL
    ),
    nearest AS (
        SELECT u.openalex_id, n.adm1_code
        FROM unmatched u
        CROSS JOIN LATERAL (
            SELECT a.adm1_code, ST_Distance(a.geom, u.geom) AS dist_deg
            FROM atlas.admin_regions a
            WHERE a.country_iso3 = u.country_iso3
            ORDER BY a.geom <-> u.geom
            LIMIT 1
        ) n
        WHERE n.dist_deg <= coastal_deg
    )
    UPDATE atlas.institutions i
    SET adm1_code = n.adm1_code,
        match_method = 'coastal_nearest'
    FROM nearest n
    WHERE i.openalex_id = n.openalex_id;

    RETURN QUERY
    SELECT i.match_method, COUNT(*)::bigint
    FROM atlas.institutions i
    GROUP BY i.match_method
    ORDER BY i.match_method;
END;
$$;
