#!/usr/bin/env python3
"""Fetch ADM1 subnational boundaries (geoBoundaries gbOpen) and verified
scientific institutions (OpenAlex CC0) for all 7 Central American countries.

Zero API keys, zero authentication, 100% free open-data sources, stdlib only.

Usage:
    python scripts/update_subnational.py
    python scripts/update_subnational.py --simplify 0.008
    python scripts/update_subnational.py --dry-run

Outputs:
    data/subnational_adm1.geojson   - 97 ADM1 polygons + aggregated OpenAlex metrics
    data/institutions.json          - Verified geocoded institutions + ADM1 assignment
    data/subnational_summary.json   - Compact tabular summary of all ADM1 units

Data policy:
    National World Bank indicators are NEVER downscaled to ADM1 polygons.
    ADM1 metrics strictly reflect OpenAlex-indexed institutions physically
    located inside each department / province / district / comarca.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import random
import re
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
COUNTRIES_FILE = ROOT / "data" / "countries.json"
OUT_ADM1_GEOJSON = ROOT / "data" / "subnational_adm1.geojson"
OUT_INSTITUTIONS = ROOT / "data" / "institutions.json"
OUT_SUMMARY = ROOT / "data" / "subnational_summary.json"

GEOBOUNDARIES_API = "https://www.geoboundaries.org/api/current/gbOpen/{iso3}/ADM1/"
NATURAL_EARTH_ADM1_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
    "geojson/ne_10m_admin_1_states_provinces.geojson"
)
OPENALEX_API = "https://api.openalex.org/institutions"
USER_AGENT = "AtlasInnovationCentralAmerica/0.3 (open research project; no-auth open data)"
RETRYABLE_STATUS = {408, 429, 500, 502, 503, 504}

DEFAULT_COUNTRIES = [
    {"iso3": "BLZ", "iso2": "BZ", "name_en": "Belize", "name_es": "Belice"},
    {"iso3": "GTM", "iso2": "GT", "name_en": "Guatemala", "name_es": "Guatemala"},
    {"iso3": "HND", "iso2": "HN", "name_en": "Honduras", "name_es": "Honduras"},
    {"iso3": "SLV", "iso2": "SV", "name_en": "El Salvador", "name_es": "El Salvador"},
    {"iso3": "NIC", "iso2": "NI", "name_en": "Nicaragua", "name_es": "Nicaragua"},
    {"iso3": "CRI", "iso2": "CR", "name_en": "Costa Rica", "name_es": "Costa Rica"},
    {"iso3": "PAN", "iso2": "PA", "name_en": "Panama", "name_es": "Panamá"},
]

OPENALEX_FIELDS = ",".join([
    "id",
    "ror",
    "display_name",
    "display_name_acronyms",
    "type",
    "country_code",
    "geo",
    "homepage_url",
    "works_count",
    "cited_by_count",
    "summary_stats",
    "topics",
    "updated_date",
])

ADM1_TYPE_LABELS = {
    "BLZ": {"es": "Distrito", "en": "District"},
    "GTM": {"es": "Departamento", "en": "Department"},
    "HND": {"es": "Departamento", "en": "Department"},
    "SLV": {"es": "Departamento", "en": "Department"},
    "NIC": {"es": "Departamento / Región", "en": "Department / Region"},
    "CRI": {"es": "Provincia", "en": "Province"},
    "PAN": {"es": "Provincia / Comarca", "en": "Province / Comarca"},
}


def load_countries() -> list[dict[str, str]]:
    if COUNTRIES_FILE.exists():
        try:
            data = json.loads(COUNTRIES_FILE.read_text(encoding="utf-8"))
            if isinstance(data, list) and data:
                return data
        except (OSError, ValueError):
            pass
    return list(DEFAULT_COUNTRIES)


def fetch_json(url: str, retries: int = 4, timeout: int = 60, base_delay: float = 0.7) -> Any:
    headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    last_exc: Exception | None = None
    for attempt in range(1, retries + 2):
        try:
            req = Request(url, headers=headers)
            with urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except HTTPError as exc:
            detail = ""
            try:
                detail = " ".join(exc.read().decode("utf-8", errors="replace").split())[:200]
            except OSError:
                pass
            last_exc = RuntimeError(f"HTTP {exc.code} {exc.reason}" + (f" ({detail})" if detail else ""))
            if exc.code not in RETRYABLE_STATUS or attempt > retries:
                raise last_exc from exc
        except (URLError, TimeoutError, ValueError, OSError) as exc:
            last_exc = exc
            if attempt > retries:
                raise
        wait = base_delay * (2 ** (attempt - 1)) + random.uniform(0.05, 0.35)
        print(f"  Retry {attempt}/{retries} after {wait:.2f}s ({last_exc})")
        time.sleep(wait)
    raise last_exc or RuntimeError("Unexpected fetch failure")


def write_json_atomic(target: Path, data: Any, compact: bool = False) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{target.stem}_", suffix=".tmp", dir=str(target.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
            if compact:
                json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
            else:
                json.dump(data, fh, ensure_ascii=False, indent=2)
            fh.write("\n")
        os.replace(tmp_name, target)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def slugify_code(name: str, iso3: str, shape_id: str) -> str:
    clean = re.sub(r"[^A-Za-z0-9]+", "_", name.upper()).strip("_")[:18] or "REGION"
    suffix = re.sub(r"[^A-Za-z0-9]", "", shape_id)[-6:] or "000000"
    return f"{iso3}-{clean}-{suffix}"


SLV_ISO_CODES = {
    "Ahuachapán": "SV-AH",
    "Cabañas": "SV-CA",
    "Chalatenango": "SV-CH",
    "Cuscatlán": "SV-CU",
    "La Libertad": "SV-LI",
    "La Paz": "SV-PA",
    "La Unión": "SV-UN",
    "Morazán": "SV-MO",
    "San Miguel": "SV-SM",
    "San Salvador": "SV-SS",
    "San Vicente": "SV-SV",
    "Santa Ana": "SV-SA",
    "Sonsonate": "SV-SO",
    "Usulután": "SV-US",
}

NAME_NORMALIZATIONS = {
    "Bay Islands": "Islas de la Bahía",
    "Colón Province": "Colón",
    "Rio San Juan": "Río San Juan",
    "Atlántico Norte": "Costa Caribe Norte",
    "Atlántico Sur": "Costa Caribe Sur",
}


def clean_adm1_name(raw: str, iso3: str) -> str:
    name = " ".join(str(raw or "").strip().split())
    for prefix in ("Provincia de ", "Provincia ", "Departamento de ", "Departamento "):
        if name.startswith(prefix):
            name = name[len(prefix):].strip()
    if name.endswith(" (Departamento)"):
        name = name[: -len(" (Departamento)")].strip()
    return NAME_NORMALIZATIONS.get(name, name)


# ---- Pure-stdlib geometry helpers (simplify, bbox, area, point-in-polygon) ----

def _perp_dist(pt: list[float], start: list[float], end: list[float]) -> float:
    dx = end[0] - start[0]
    dy = end[1] - start[1]
    if dx == 0.0 and dy == 0.0:
        return math.hypot(pt[0] - start[0], pt[1] - start[1])
    t = max(0.0, min(1.0, ((pt[0] - start[0]) * dx + (pt[1] - start[1]) * dy) / (dx * dx + dy * dy)))
    proj_x = start[0] + t * dx
    proj_y = start[1] + t * dy
    return math.hypot(pt[0] - proj_x, pt[1] - proj_y)


def _douglas_peucker_iter(pts: list[list[float]], tol: float) -> list[list[float]]:
    if tol <= 0 or len(pts) <= 4:
        return pts
    keep = [False] * len(pts)
    keep[0] = True
    keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        lo, hi = stack.pop()
        if hi - lo <= 1:
            continue
        max_d = -1.0
        idx = -1
        a = pts[lo]
        b = pts[hi]
        for i in range(lo + 1, hi):
            d = _perp_dist(pts[i], a, b)
            if d > max_d:
                max_d = d
                idx = i
        if max_d > tol and idx != -1:
            keep[idx] = True
            stack.append((lo, idx))
            stack.append((idx, hi))
    return [p for p, k in zip(pts, keep) if k]


def simplify_ring(ring: list[list[float]], tol: float, ndigits: int = 4) -> list[list[float]]:
    if len(ring) < 4:
        return [[round(p[0], ndigits), round(p[1], ndigits)] for p in ring]
    # Split closed ring into two halves so start/end isn't collapsed poorly.
    pts = ring if ring[0] == ring[-1] else ring + [ring[0]]
    mid = max(1, len(pts) // 2)
    h1 = _douglas_peucker_iter(pts[: mid + 1], tol)
    h2 = _douglas_peucker_iter(pts[mid:], tol)
    merged = h1[:-1] + h2
    if len(merged) < 4:
        merged = pts
    rounded = [[round(p[0], ndigits), round(p[1], ndigits)] for p in merged]
    dedup = [rounded[0]]
    for pt in rounded[1:]:
        if pt != dedup[-1]:
            dedup.append(pt)
    if dedup[0] != dedup[-1]:
        dedup.append(dedup[0])
    if len(dedup) < 4:
        # Preserve original rounded ring if simplification collapsed a tiny island.
        orig = [[round(p[0], ndigits), round(p[1], ndigits)] for p in pts]
        if orig[0] != orig[-1]:
            orig.append(orig[0])
        return orig
    return dedup


def simplify_geometry(geom: dict[str, Any], tol: float, ndigits: int = 4) -> dict[str, Any]:
    gtype = geom.get("type")
    coords = geom.get("coordinates", [])
    if gtype == "Polygon":
        return {
            "type": "Polygon",
            "coordinates": [simplify_ring(r, tol, ndigits) for r in coords],
        }
    if gtype == "MultiPolygon":
        return {
            "type": "MultiPolygon",
            "coordinates": [[simplify_ring(r, tol, ndigits) for r in poly] for poly in coords],
        }
    return geom


def ring_bbox(ring: list[list[float]]) -> tuple[float, float, float, float]:
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return (min(xs), min(ys), max(xs), max(ys))


def geom_polygons(geom: dict[str, Any]) -> list[list[list[list[float]]]]:
    gtype = geom.get("type")
    if gtype == "Polygon":
        return [geom["coordinates"]]
    if gtype == "MultiPolygon":
        return geom["coordinates"]
    return []


def geom_bbox(geom: dict[str, Any]) -> tuple[float, float, float, float]:
    boxes = [ring_bbox(poly[0]) for poly in geom_polygons(geom) if poly and poly[0]]
    return (
        min(b[0] for b in boxes),
        min(b[1] for b in boxes),
        max(b[2] for b in boxes),
        max(b[3] for b in boxes),
    )


def point_in_ring(lon: float, lat: float, ring: list[list[float]]) -> bool:
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if ((yi > lat) != (yj > lat)) and (
            lon < (xj - xi) * (lat - yi) / ((yj - yi) if (yj - yi) != 0 else 1e-18) + xi
        ):
            inside = not inside
        j = i
    return inside


def point_in_geom(lon: float, lat: float, geom: dict[str, Any]) -> bool:
    for poly in geom_polygons(geom):
        if not poly or not poly[0]:
            continue
        if not point_in_ring(lon, lat, poly[0]):
            continue
        in_hole = any(point_in_ring(lon, lat, hole) for hole in poly[1:])
        if not in_hole:
            return True
    return False


def min_dist_to_geom_deg(lon: float, lat: float, geom: dict[str, Any]) -> float:
    best = float("inf")
    pt = [lon, lat]
    for poly in geom_polygons(geom):
        for ring in poly:
            for i in range(len(ring) - 1):
                d = _perp_dist(pt, ring[i], ring[i + 1])
                if d < best:
                    best = d
    return best


def fetch_adm1_boundaries(
    countries: list[dict[str, str]],
    simplify_tol: float,
    delay: float,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, list[dict[str, Any]]]]:
    """Return (simplified_features, boundary_sources, raw_features_by_iso3).

    Uses geoBoundaries gbOpen ADM1 by default and automatically falls back to
    Natural Earth 1:10m admin_1 (public domain, zero auth) when a country's
    geoBoundaries snapshot has fewer features than its declared admUnitCount
    (e.g., Nicaragua: 12 returned vs 17 official ADM1 units).
    """
    features: list[dict[str, Any]] = []
    sources: list[dict[str, Any]] = []
    raw_by_iso3: dict[str, list[dict[str, Any]]] = {}
    ne_cache: list[dict[str, Any]] | None = None

    def get_ne_features(iso3: str) -> list[dict[str, Any]]:
        nonlocal ne_cache
        if ne_cache is None:
            print("Downloading Natural Earth 1:10m ADM1 fallback dataset...")
            ne_payload = fetch_json(NATURAL_EARTH_ADM1_URL, timeout=90)
            ne_cache = ne_payload.get("features", [])
        return [
            f for f in ne_cache
            if (f.get("properties") or {}).get("adm0_a3") == iso3
        ]

    for c in countries:
        iso3 = c["iso3"].upper()
        meta_url = GEOBOUNDARIES_API.format(iso3=iso3)
        print(f"Fetching geoBoundaries ADM1 metadata for {iso3}...")
        meta = fetch_json(meta_url)
        geo_url = meta.get("simplifiedGeometryGeoJSON") or meta.get("gjDownloadURL")
        if not geo_url:
            raise RuntimeError(f"No GeoJSON URL returned for {iso3}")

        gj = fetch_json(geo_url, timeout=90)
        raw_feats = gj.get("features", [])
        expected_raw = meta.get("admUnitCount")
        expected_count = int(expected_raw) if expected_raw and str(expected_raw).isdigit() else len(raw_feats)

        provider_name = "geoBoundaries (gbOpen)"
        source_license = meta.get("boundaryLicense")
        source_year = meta.get("boundaryYearRepresented")
        source_url = meta.get("boundaryCanonical") or meta_url
        download_url = geo_url
        boundary_source = meta.get("boundarySource")
        using_ne = False

        if len(raw_feats) < expected_count:
            ne_feats = get_ne_features(iso3)
            if len(ne_feats) >= expected_count:
                print(
                    f"  INFO {iso3}: geoBoundaries returned {len(raw_feats)}/{expected_count} units; "
                    f"using Natural Earth 1:10m ({len(ne_feats)}/{expected_count} complete)."
                )
                raw_feats = ne_feats
                provider_name = "Natural Earth 1:10m"
                source_license = "Public Domain"
                source_year = "2022"
                source_url = "https://www.naturalearthdata.com/"
                download_url = NATURAL_EARTH_ADM1_URL
                boundary_source = "Natural Earth admin_1_states_provinces"
                using_ne = True

        raw_by_iso3[iso3] = []
        seen_codes: set[str] = set()
        for f in raw_feats:
            props = f.get("properties") or {}
            geom = f.get("geometry") or {}
            if geom.get("type") not in {"Polygon", "MultiPolygon"}:
                continue

            if using_ne:
                raw_name = props.get("name") or props.get("name_es") or "Unknown"
                iso_code = str(props.get("iso_3166_2") or "").strip()
                shape_id = str(props.get("ne_id") or props.get("adm1_code") or "").strip()
            else:
                raw_name = props.get("shapeName") or "Unknown"
                iso_code = str(props.get("shapeISO") or "").strip()
                shape_id = str(props.get("shapeID") or "").strip()

            name = clean_adm1_name(raw_name, iso3)
            if (not iso_code or iso_code == "None") and iso3 == "SLV":
                iso_code = SLV_ISO_CODES.get(name, "")
            adm1_code = iso_code if iso_code and iso_code != "None" else slugify_code(name, iso3, shape_id)
            if adm1_code in seen_codes:
                adm1_code = slugify_code(name, iso3, shape_id)
            seen_codes.add(adm1_code)

            # Keep unsimplified geometry in memory for accurate point-in-polygon joins.
            raw_by_iso3[iso3].append({
                "adm1_code": adm1_code,
                "name": name,
                "geom": geom,
                "bbox": geom_bbox(geom),
            })

            simp_geom = simplify_geometry(geom, tol=simplify_tol, ndigits=4)
            type_meta = ADM1_TYPE_LABELS.get(iso3, {"es": "Región ADM1", "en": "ADM1 Region"})

            features.append({
                "type": "Feature",
                "properties": {
                    "adm1_code": adm1_code,
                    "shape_id": shape_id,
                    "iso3": iso3,
                    "country_es": c["name_es"],
                    "country_en": c["name_en"],
                    "name": name,
                    "unit_type_es": type_meta["es"],
                    "unit_type_en": type_meta["en"],
                    "boundary_year": source_year,
                    "license": source_license,
                    "source": provider_name,
                },
                "geometry": simp_geom,
            })

        sources.append({
            "iso3": iso3,
            "provider": provider_name,
            "adm1_count": len(raw_by_iso3[iso3]),
            "boundary_year": source_year,
            "boundary_source": boundary_source,
            "license": source_license,
            "source_url": source_url,
            "download_url": download_url,
        })
        print(
            f"  OK {iso3}: {len(raw_by_iso3[iso3])} ADM1 units "
            f"[{provider_name}, year={source_year}, license={source_license}]"
        )
        time.sleep(delay)

    features.sort(key=lambda ft: (ft["properties"]["iso3"], ft["properties"]["name"]))
    return features, sources, raw_by_iso3


def fetch_openalex_institutions(countries: list[dict[str, str]], delay: float) -> list[dict[str, Any]]:
    institutions: list[dict[str, Any]] = []
    for c in countries:
        iso2 = c["iso2"].upper()
        iso3 = c["iso3"].upper()
        page = 1
        country_total = 0
        print(f"Fetching OpenAlex institutions for {iso3} ({iso2})...")

        while True:
            params = urlencode({
                "filter": f"country_code:{iso2}",
                "per-page": 200,
                "page": page,
                "select": OPENALEX_FIELDS,
            })
            payload = fetch_json(f"{OPENALEX_API}?{params}", timeout=45)
            results = payload.get("results") or []
            if not results:
                break

            for item in results:
                geo = item.get("geo") or {}
                lat = geo.get("latitude")
                lon = geo.get("longitude")
                if lat is not None and lon is not None:
                    try:
                        lat = round(float(lat), 5)
                        lon = round(float(lon), 5)
                    except (TypeError, ValueError):
                        lat = lon = None
                else:
                    lat = lon = None

                stats = item.get("summary_stats") or {}
                topics = [
                    {"name": t.get("display_name"), "count": t.get("count", 0)}
                    for t in (item.get("topics") or [])[:3]
                    if t.get("display_name")
                ]

                institutions.append({
                    "openalex_id": item.get("id"),
                    "ror": item.get("ror"),
                    "name": item.get("display_name"),
                    "acronyms": item.get("display_name_acronyms") or [],
                    "type": item.get("type") or "other",
                    "country_iso3": iso3,
                    "country_iso2": iso2,
                    "city": geo.get("city"),
                    "geo_region": geo.get("region"),
                    "latitude": lat,
                    "longitude": lon,
                    "works_count": int(item.get("works_count") or 0),
                    "cited_by_count": int(item.get("cited_by_count") or 0),
                    "h_index": stats.get("h_index"),
                    "i10_index": stats.get("i10_index"),
                    "homepage_url": item.get("homepage_url"),
                    "top_topics": topics,
                    "updated_date": item.get("updated_date"),
                    "adm1_code": None,
                    "adm1_name": None,
                    "match_method": "missing_coords" if (lat is None or lon is None) else "unmatched",
                })
                country_total += 1

            meta_count = int((payload.get("meta") or {}).get("count") or 0)
            if page * 200 >= meta_count:
                break
            page += 1
            time.sleep(delay)

        print(f"  OK {iso3}: {country_total} institutions")
        time.sleep(delay)

    institutions.sort(key=lambda x: (-x["works_count"], x["country_iso3"], str(x["name"])))
    return institutions


def spatial_join_institutions(
    institutions: list[dict[str, Any]],
    raw_by_iso3: dict[str, list[dict[str, Any]]],
    coastal_tol_deg: float = 0.12,
) -> dict[str, int]:
    counts = {"within": 0, "coastal_nearest": 0, "missing_coords": 0, "unmatched": 0}
    for inst in institutions:
        lat = inst["latitude"]
        lon = inst["longitude"]
        if lat is None or lon is None:
            counts["missing_coords"] += 1
            continue

        candidates = raw_by_iso3.get(inst["country_iso3"], [])
        matched = None
        for reg in candidates:
            minx, miny, maxx, maxy = reg["bbox"]
            if lon < minx or lon > maxx or lat < miny or lat > maxy:
                continue
            if point_in_geom(lon, lat, reg["geom"]):
                matched = reg
                break

        if matched:
            inst["adm1_code"] = matched["adm1_code"]
            inst["adm1_name"] = matched["name"]
            inst["match_method"] = "within"
            counts["within"] += 1
            continue

        # Check tiny coastal tolerance so shoreline ports/islands match accurately.
        best_reg = None
        best_dist = float("inf")
        for reg in candidates:
            minx, miny, maxx, maxy = reg["bbox"]
            if (
                lon < minx - coastal_tol_deg
                or lon > maxx + coastal_tol_deg
                or lat < miny - coastal_tol_deg
                or lat > maxy + coastal_tol_deg
            ):
                continue
            d = min_dist_to_geom_deg(lon, lat, reg["geom"])
            if d < best_dist:
                best_dist = d
                best_reg = reg

        if best_reg and best_dist <= coastal_tol_deg:
            inst["adm1_code"] = best_reg["adm1_code"]
            inst["adm1_name"] = best_reg["name"]
            inst["match_method"] = "coastal_nearest"
            counts["coastal_nearest"] += 1
        else:
            inst["match_method"] = "unmatched"
            counts["unmatched"] += 1

    return counts


def aggregate_adm1_metrics(
    features: list[dict[str, Any]],
    institutions: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    by_adm1: dict[str, dict[str, Any]] = {}
    for f in features:
        p = f["properties"]
        by_adm1[p["adm1_code"]] = {
            "adm1_code": p["adm1_code"],
            "iso3": p["iso3"],
            "country_es": p["country_es"],
            "country_en": p["country_en"],
            "name": p["name"],
            "unit_type_es": p["unit_type_es"],
            "unit_type_en": p["unit_type_en"],
            "boundary_year": p["boundary_year"],
            "license": p["license"],
            "source": p["source"],
            "institutions_count": 0,
            "education_count": 0,
            "research_count": 0,
            "works_count": 0,
            "cited_by_count": 0,
            "top_institutions": [],
        }

    grouped_insts: dict[str, list[dict[str, Any]]] = {k: [] for k in by_adm1}
    for inst in institutions:
        code = inst.get("adm1_code")
        if code not in by_adm1:
            continue
        agg = by_adm1[code]
        agg["institutions_count"] += 1
        if inst["type"] == "education":
            agg["education_count"] += 1
        if inst["type"] in {"facility", "government", "nonprofit", "healthcare"}:
            agg["research_count"] += 1
        agg["works_count"] += inst["works_count"]
        agg["cited_by_count"] += inst["cited_by_count"]
        grouped_insts[code].append(inst)

    for code, items in grouped_insts.items():
        items.sort(key=lambda x: -x["works_count"])
        by_adm1[code]["top_institutions"] = [
            {
                "name": it["name"],
                "type": it["type"],
                "works_count": it["works_count"],
                "cited_by_count": it["cited_by_count"],
                "openalex_id": it["openalex_id"],
                "ror": it["ror"],
            }
            for it in items[:5]
        ]

    # Copy aggregated metrics onto GeoJSON feature properties.
    for f in features:
        p = f["properties"]
        agg = by_adm1[p["adm1_code"]]
        p["institutions_count"] = agg["institutions_count"]
        p["education_count"] = agg["education_count"]
        p["research_count"] = agg["research_count"]
        p["works_count"] = agg["works_count"]
        p["cited_by_count"] = agg["cited_by_count"]

    regions = list(by_adm1.values())
    regions.sort(key=lambda r: (r["iso3"], -r["works_count"], r["name"]))
    return regions


def main() -> int:
    parser = argparse.ArgumentParser(description="Build ADM1 boundaries and OpenAlex subnational datasets.")
    parser.add_argument("--simplify", type=float, default=0.008, help="Douglas-Peucker tolerance in degrees (default: 0.008).")
    parser.add_argument("--delay", type=float, default=0.2, help="Delay between API calls in seconds (default: 0.2).")
    parser.add_argument("--dry-run", action="store_true", help="Fetch and report stats without writing files.")
    args = parser.parse_args()

    now_iso = datetime.now(timezone.utc).isoformat()
    countries = load_countries()

    features, boundary_sources, raw_by_iso3 = fetch_adm1_boundaries(
        countries, simplify_tol=args.simplify, delay=args.delay
    )
    institutions = fetch_openalex_institutions(countries, delay=args.delay)
    match_stats = spatial_join_institutions(institutions, raw_by_iso3)
    regions = aggregate_adm1_metrics(features, institutions)

    total_works = sum(i["works_count"] for i in institutions)
    total_cited = sum(i["cited_by_count"] for i in institutions)
    adm1_with_inst = sum(1 for r in regions if r["institutions_count"] > 0)

    print(
        f"\nSummary: {len(features)} ADM1 regions ({adm1_with_inst} with indexed institutions), "
        f"{len(institutions)} OpenAlex institutions, {total_works} works, {total_cited} citations"
    )
    print("Spatial join breakdown:", match_stats)

    if args.dry_run:
        print("Dry run: no files written.")
        return 0

    adm1_geojson = {
        "type": "FeatureCollection",
        "name": "Central America ADM1 (geoBoundaries gbOpen + OpenAlex)",
        "metadata": {
            "generated_at": now_iso,
            "boundary_provider": "geoBoundaries gbOpen + Natural Earth 1:10m fallback (free, no auth)",
            "metrics_provider": "OpenAlex API CC0 (free, no auth)",
            "simplification_deg": args.simplify,
            "notes": (
                "ADM1 metrics strictly aggregate OpenAlex-indexed institutions "
                "located in each territory. National indicators are never downscaled."
            ),
            "boundary_sources": boundary_sources,
        },
        "features": features,
    }

    inst_payload = {
        "metadata": {
            "title": "Central America Research & Innovation Institutions (OpenAlex)",
            "source": "OpenAlex API (https://api.openalex.org/institutions)",
            "license": "CC0 1.0 Public Domain",
            "requires_auth": False,
            "generated_at": now_iso,
            "summary": {
                "total_institutions": len(institutions),
                "total_works": total_works,
                "total_cited_by": total_cited,
                "spatial_join": match_stats,
            },
        },
        "institutions": institutions,
    }

    summary_payload = {
        "metadata": {
            "title": "Atlas of Innovation — Central America ADM1 Summary",
            "generated_at": now_iso,
            "boundary_provider": "geoBoundaries gbOpen + Natural Earth 1:10m fallback",
            "metrics_provider": "OpenAlex API (CC0, zero auth)",
            "notes": (
                "Counts reflect OpenAlex-indexed institutions physically inside each "
                "ADM1 unit. Zero means no institution indexed in OpenAlex for that unit, "
                "not absence of economic or innovation activity."
            ),
            "summary": {
                "countries": len(countries),
                "adm1_regions": len(regions),
                "adm1_with_institutions": adm1_with_inst,
                "total_institutions": len(institutions),
                "total_works": total_works,
                "total_cited_by": total_cited,
                "spatial_join": match_stats,
            },
            "boundary_sources": boundary_sources,
        },
        "regions": regions,
    }

    write_json_atomic(OUT_ADM1_GEOJSON, adm1_geojson, compact=True)
    write_json_atomic(OUT_INSTITUTIONS, inst_payload, compact=False)
    write_json_atomic(OUT_SUMMARY, summary_payload, compact=False)

    print(f"Wrote {OUT_ADM1_GEOJSON} ({OUT_ADM1_GEOJSON.stat().st_size} bytes)")
    print(f"Wrote {OUT_INSTITUTIONS} ({OUT_INSTITUTIONS.stat().st_size} bytes)")
    print(f"Wrote {OUT_SUMMARY} ({OUT_SUMMARY.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
