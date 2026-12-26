-- Atlas of Innovation - Central America
-- Public read-only API views & GeoJSON RPC functions for PostgREST / QGIS
-- Zero API key required: anonymous read-only role (web_anon)

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'web_anon') THEN
        CREATE ROLE web_anon NOLOGIN;
    END IF;
END
$$;

-- 1. Free open-data sources catalog
CREATE OR REPLACE VIEW api.data_sources AS
SELECT source_key, name, url, license, requires_auth, is_free, description
FROM atlas.data_sources
ORDER BY source_key;

-- 2. Countries overview
CREATE OR REPLACE VIEW api.countries AS
SELECT
    c.iso3,
    c.iso2,
    c.name_es,
    c.name_en,
    c.flag_emoji,
    ROUND((ST_Area(c.geom::geography) / 1000000.0)::numeric, 1)::double precision AS area_km2,
    (SELECT COUNT(*) FROM atlas.admin_regions a WHERE a.country_iso3 = c.iso3)::int AS adm1_count,
    (SELECT COUNT(*) FROM atlas.institutions i WHERE i.country_iso3 = c.iso3)::int AS institutions_count,
    (SELECT COALESCE(SUM(i.works_count), 0) FROM atlas.institutions i WHERE i.country_iso3 = c.iso3)::bigint AS works_count
FROM atlas.countries c
ORDER BY c.iso3;

-- 3. National indicators catalog
CREATE OR REPLACE VIEW api.indicators AS
SELECT code, name_en, name_es, unit_en, unit_es, dimension, source, source_last_updated
FROM atlas.indicators
ORDER BY code;

-- 4. Full observation series (NULLs preserved faithfully)
CREATE OR REPLACE VIEW api.indicator_observations AS
SELECT
    o.country_iso3,
    o.indicator_code,
    o.year,
    o.value,
    o.error_note,
    i.unit_en,
    i.source
FROM atlas.indicator_observations o
JOIN atlas.indicators i ON i.code = o.indicator_code
ORDER BY o.country_iso3, o.indicator_code, o.year;

-- 5. Latest non-null observation per country and indicator
CREATE OR REPLACE VIEW api.country_latest_indicators AS
SELECT DISTINCT ON (o.country_iso3, o.indicator_code)
    o.country_iso3,
    o.indicator_code,
    i.name_es,
    i.name_en,
    i.unit_es,
    i.unit_en,
    i.dimension,
    i.source,
    o.year,
    o.value
FROM atlas.indicator_observations o
JOIN atlas.indicators i ON i.code = o.indicator_code
WHERE o.value IS NOT NULL
ORDER BY o.country_iso3, o.indicator_code, o.year DESC;

-- 6. Coverage matrix view (honest gap auditing)
CREATE OR REPLACE VIEW api.indicator_coverage AS
SELECT
    c.iso3 AS country_iso3,
    i.code AS indicator_code,
    COUNT(o.value)::int AS observations_count,
    MIN(o.year) FILTER (WHERE o.value IS NOT NULL) AS min_year,
    MAX(o.year) FILTER (WHERE o.value IS NOT NULL) AS max_year
FROM atlas.countries c
CROSS JOIN atlas.indicators i
LEFT JOIN atlas.indicator_observations o
    ON o.country_iso3 = c.iso3 AND o.indicator_code = i.code
GROUP BY c.iso3, i.code
ORDER BY c.iso3, i.code;

-- 7. Subnational ADM1 live spatial aggregation (OpenAlex institutions only; no downscaling)
CREATE OR REPLACE VIEW api.admin_region_summary AS
SELECT
    a.adm1_code,
    a.country_iso3 AS iso3,
    c.name_es AS country_es,
    c.name_en AS country_en,
    a.name,
    a.unit_type_es,
    a.unit_type_en,
    a.boundary_year,
    a.license,
    a.source,
    a.area_km2,
    COUNT(i.openalex_id)::int AS institutions_count,
    COUNT(i.openalex_id) FILTER (WHERE i.inst_type = 'education')::int AS education_count,
    COUNT(i.openalex_id) FILTER (WHERE i.inst_type IN ('facility', 'government', 'nonprofit', 'healthcare'))::int AS research_count,
    COALESCE(SUM(i.works_count), 0)::bigint AS works_count,
    COALESCE(SUM(i.cited_by_count), 0)::bigint AS cited_by_count
FROM atlas.admin_regions a
JOIN atlas.countries c ON c.iso3 = a.country_iso3
LEFT JOIN atlas.institutions i ON i.adm1_code = a.adm1_code
GROUP BY
    a.adm1_code, a.country_iso3, c.name_es, c.name_en, a.name,
    a.unit_type_es, a.unit_type_en, a.boundary_year, a.license, a.source, a.area_km2
ORDER BY a.country_iso3, works_count DESC, a.name;

-- 8. Institutions flat table
CREATE OR REPLACE VIEW api.institutions AS
SELECT
    i.openalex_id,
    i.ror,
    i.name,
    i.acronyms,
    i.inst_type AS type,
    i.country_iso3,
    i.adm1_code,
    a.name AS adm1_name,
    i.city,
    ST_Y(i.geom) AS latitude,
    ST_X(i.geom) AS longitude,
    i.works_count,
    i.cited_by_count,
    i.h_index,
    i.i10_index,
    i.homepage_url,
    i.top_topics,
    i.match_method,
    i.updated_date
FROM atlas.institutions i
LEFT JOIN atlas.admin_regions a ON a.adm1_code = i.adm1_code
ORDER BY i.works_count DESC, i.name;

-- 9. GeoJSON RPC: Countries (ADM0)
CREATE OR REPLACE FUNCTION api.countries_geojson()
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
    SELECT jsonb_build_object(
        'type', 'FeatureCollection',
        'name', 'Central America ADM0 (PostGIS)',
        'features', COALESCE(jsonb_agg(
            jsonb_build_object(
                'type', 'Feature',
                'properties', jsonb_build_object(
                    'iso3', TRIM(c.iso3),
                    'iso2', TRIM(c.iso2),
                    'name_es', c.name_es,
                    'name_en', c.name_en
                ),
                'geometry', ST_AsGeoJSON(c.geom, 4)::jsonb
            )
            ORDER BY c.iso3
        ), '[]'::jsonb)
    )
    FROM atlas.countries c
    WHERE c.geom IS NOT NULL;
$$;

-- 10. GeoJSON RPC: ADM1 departments / provinces / districts
CREATE OR REPLACE FUNCTION api.admin_regions_geojson(p_iso3 TEXT DEFAULT NULL)
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
    SELECT jsonb_build_object(
        'type', 'FeatureCollection',
        'name', 'Central America ADM1 (PostGIS)',
        'features', COALESCE(jsonb_agg(
            jsonb_build_object(
                'type', 'Feature',
                'properties', jsonb_build_object(
                    'adm1_code', s.adm1_code,
                    'iso3', TRIM(s.iso3),
                    'country_es', s.country_es,
                    'country_en', s.country_en,
                    'name', s.name,
                    'unit_type_es', s.unit_type_es,
                    'unit_type_en', s.unit_type_en,
                    'boundary_year', s.boundary_year,
                    'license', s.license,
                    'source', s.source,
                    'area_km2', s.area_km2,
                    'institutions_count', s.institutions_count,
                    'education_count', s.education_count,
                    'research_count', s.research_count,
                    'works_count', s.works_count,
                    'cited_by_count', s.cited_by_count
                ),
                'geometry', ST_AsGeoJSON(a.geom, 4)::jsonb
            )
            ORDER BY s.iso3, s.name
        ), '[]'::jsonb)
    )
    FROM api.admin_region_summary s
    JOIN atlas.admin_regions a ON a.adm1_code = s.adm1_code
    WHERE (p_iso3 IS NULL OR TRIM(s.iso3) = UPPER(TRIM(p_iso3)));
$$;

-- 11. GeoJSON RPC: Institutions points (OpenAlex CC0)
CREATE OR REPLACE FUNCTION api.institutions_geojson(
    p_iso3 TEXT DEFAULT NULL,
    p_adm1_code TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
    SELECT jsonb_build_object(
        'type', 'FeatureCollection',
        'name', 'Central America Research Institutions (PostGIS)',
        'features', COALESCE(jsonb_agg(
            jsonb_build_object(
                'type', 'Feature',
                'properties', jsonb_build_object(
                    'openalex_id', i.openalex_id,
                    'ror', i.ror,
                    'name', i.name,
                    'type', i.type,
                    'country_iso3', TRIM(i.country_iso3),
                    'adm1_code', i.adm1_code,
                    'adm1_name', i.adm1_name,
                    'city', i.city,
                    'works_count', i.works_count,
                    'cited_by_count', i.cited_by_count,
                    'homepage_url', i.homepage_url,
                    'match_method', i.match_method
                ),
                'geometry', ST_AsGeoJSON(ST_SetSRID(ST_MakePoint(i.longitude, i.latitude), 4326), 5)::jsonb
            )
            ORDER BY i.works_count DESC
        ), '[]'::jsonb)
    )
    FROM api.institutions i
    WHERE i.latitude IS NOT NULL
      AND i.longitude IS NOT NULL
      AND (p_iso3 IS NULL OR TRIM(i.country_iso3) = UPPER(TRIM(p_iso3)))
      AND (p_adm1_code IS NULL OR i.adm1_code = p_adm1_code);
$$;

-- 12. Bundle RPC matching static data/indicators.json shape for seamless frontend parity
CREATE OR REPLACE FUNCTION api.indicators_bundle()
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
    WITH series AS (
        SELECT
            TRIM(c.iso3) AS iso3,
            ind.code,
            jsonb_build_object(
                'name', ind.name_en,
                'source', ind.source,
                'unit', ind.unit_en,
                'dimension', ind.dimension,
                'source_last_updated', ind.source_last_updated,
                'observations', COALESCE((
                    SELECT jsonb_agg(
                        jsonb_build_object('year', o.year, 'value', o.value)
                        ORDER BY o.year
                    )
                    FROM atlas.indicator_observations o
                    WHERE o.country_iso3 = c.iso3 AND o.indicator_code = ind.code
                ), '[]'::jsonb)
            ) AS ind_obj
        FROM atlas.countries c
        CROSS JOIN atlas.indicators ind
    ),
    by_country AS (
        SELECT iso3, jsonb_build_object('indicators', jsonb_object_agg(code, ind_obj)) AS country_obj
        FROM series
        GROUP BY iso3
    )
    SELECT jsonb_build_object(
        'metadata', jsonb_build_object(
            'title', 'Atlas of Innovation - Central America (PostGIS)',
            'version', '0.3.0',
            'source', 'PostgreSQL / PostGIS + PostgREST (open, no auth)',
            'generated_at', NOW(),
            'source_last_updated', (SELECT MAX(source_last_updated) FROM atlas.indicators),
            'notes', 'Served live from PostgreSQL/PostGIS; missing values remain null.'
        ),
        'countries', COALESCE((SELECT jsonb_object_agg(iso3, country_obj) FROM by_country), '{}'::jsonb)
    );
$$;

-- Read-only grants for anonymous public access (no API key, no JWT)
GRANT USAGE ON SCHEMA atlas TO web_anon;
GRANT USAGE ON SCHEMA api TO web_anon;
GRANT SELECT ON ALL TABLES IN SCHEMA api TO web_anon;
GRANT SELECT ON atlas.countries, atlas.admin_regions, atlas.indicators,
    atlas.indicator_observations, atlas.institutions, atlas.data_sources TO web_anon;
GRANT EXECUTE ON FUNCTION api.countries_geojson() TO web_anon;
GRANT EXECUTE ON FUNCTION api.admin_regions_geojson(TEXT) TO web_anon;
GRANT EXECUTE ON FUNCTION api.institutions_geojson(TEXT, TEXT) TO web_anon;
GRANT EXECUTE ON FUNCTION api.indicators_bundle() TO web_anon;
