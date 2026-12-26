#!/usr/bin/env python3
"""Fetch documented World Bank indicators for Central America.

Usage:
    python scripts/update_world_bank.py
    python scripts/update_world_bank.py --start 2010 --end 2026
    python scripts/update_world_bank.py --strict
    python scripts/update_world_bank.py --dry-run

Features:
- Batch queries (all 7 countries in one request per indicator) to minimize API load
  and avoid intermittent World Bank HTTP 400 / rate-limit responses.
- Full pagination support for wide year ranges.
- Automatic retries with exponential backoff and jitter on transient errors
  (including intermittent HTTP 400/429/5xx), logging the API error body.
- Per-country fallback if a batch request still fails.
- Preserves existing valid observations if a fetch fails (disable with --no-preserve).
- Atomic file writes to data/indicators.json.
"""
from __future__ import annotations

import argparse
import json
import os
import random
import sys
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
COUNTRIES_FILE = ROOT / "data" / "countries.json"
DEFAULT_OUTPUT = ROOT / "data" / "indicators.json"
DEFAULT_COUNTRIES = ["BLZ", "GTM", "HND", "SLV", "NIC", "CRI", "PAN"]
RETRYABLE_STATUS_CODES = {400, 408, 429, 500, 502, 503, 504}
API_BASE = "https://api.worldbank.org/v2"
USER_AGENT = "AtlasInnovationCentralAmerica/0.2 (open research project)"

INDICATORS: dict[str, dict[str, str]] = {
    "GB.XPD.RSDV.GD.ZS": {
        "name": "Research and development expenditure (% of GDP)",
        "source": "World Bank / UNESCO UIS",
        "unit": "% of GDP",
        "dimension": "science",
    },
    "SP.POP.SCIE.RD.P6": {
        "name": "Researchers in R&D (per million people)",
        "source": "World Bank / UNESCO UIS",
        "unit": "per million people",
        "dimension": "science",
    },
    "IP.PAT.RESD": {
        "name": "Patent applications, residents",
        "source": "WIPO / World Bank",
        "unit": "applications",
        "dimension": "technology",
    },
    "IT.NET.USER.ZS": {
        "name": "Individuals using the Internet (% of population)",
        "source": "ITU / World Bank",
        "unit": "% of population",
        "dimension": "technology",
    },
    "TX.VAL.TECH.MF.ZS": {
        "name": "High-technology exports (% of manufactured exports)",
        "source": "World Bank",
        "unit": "% of manufactured exports",
        "dimension": "technology",
    },
    "SE.TER.ENRR": {
        "name": "School enrollment, tertiary (% gross)",
        "source": "UNESCO UIS / World Bank",
        "unit": "% gross",
        "dimension": "human",
    },
    "NY.GDP.PCAP.PP.CD": {
        "name": "GDP per capita, PPP (current international $)",
        "source": "World Bank",
        "unit": "current international $",
        "dimension": "development",
    },
}


class WorldBankAPIError(RuntimeError):
    """Raised when the World Bank API returns a structured error payload."""


def load_countries() -> list[str]:
    if COUNTRIES_FILE.exists():
        try:
            data = json.loads(COUNTRIES_FILE.read_text(encoding="utf-8"))
            codes = [str(item["iso3"]).strip().upper() for item in data if item.get("iso3")]
            if codes:
                return codes
        except (OSError, ValueError, KeyError, TypeError) as exc:
            print(f"WARNING could not read {COUNTRIES_FILE.name}: {exc}; using defaults.")
    return list(DEFAULT_COUNTRIES)


def load_existing(path: Path) -> dict[str, Any]:
    if not path.exists():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def extract_error_message(raw_body: str) -> str:
    text = raw_body.strip()
    if not text:
        return ""
    try:
        parsed = json.loads(text)
        if isinstance(parsed, list) and parsed and isinstance(parsed[0], dict):
            msgs = parsed[0].get("message")
            if isinstance(msgs, list):
                parts = [f"{m.get('id', '')}: {m.get('value', '')}".strip(": ") for m in msgs if isinstance(m, dict)]
                if parts:
                    return " | ".join(parts)
    except ValueError:
        pass
    return " ".join(text.split())[:240]


def fetch_json_with_retries(
    url: str,
    retries: int = 4,
    timeout: int = 45,
    base_delay: float = 0.8,
) -> Any:
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "application/json",
    }
    last_exc: Exception | None = None
    for attempt in range(1, retries + 2):
        req = Request(url, headers=headers)
        try:
            with urlopen(req, timeout=timeout) as response:
                body = response.read().decode("utf-8")
                payload = json.loads(body)
        except HTTPError as exc:
            detail = ""
            try:
                detail = extract_error_message(exc.read().decode("utf-8", errors="replace"))
            except OSError:
                pass
            msg = f"HTTP {exc.code} {exc.reason}" + (f" ({detail})" if detail else "")
            last_exc = RuntimeError(msg)
            if exc.code not in RETRYABLE_STATUS_CODES or attempt > retries:
                raise last_exc from exc
        except (URLError, TimeoutError, ValueError, OSError) as exc:
            last_exc = exc
            if attempt > retries:
                raise

        else:
            if (
                isinstance(payload, list)
                and payload
                and isinstance(payload[0], dict)
                and "message" in payload[0]
            ):
                detail = extract_error_message(json.dumps(payload))
                raise WorldBankAPIError(detail or "World Bank API error payload")
            return payload

        wait = base_delay * (2 ** (attempt - 1)) + random.uniform(0.05, 0.35)
        print(f"  Retry {attempt}/{retries} after {wait:.2f}s ({last_exc})")
        time.sleep(wait)

    raise last_exc or RuntimeError("Unexpected fetch failure")


def fetch_indicator_records(
    country_expr: str,
    indicator: str,
    start: int,
    end: int,
    retries: int,
    timeout: int,
    per_page: int = 1000,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    page = 1
    total_pages = 1
    all_rows: list[dict[str, Any]] = []
    meta_out: dict[str, Any] = {}

    while page <= total_pages:
        url = (
            f"{API_BASE}/country/{country_expr}/indicator/{indicator}"
            f"?date={start}:{end}&format=json&per_page={per_page}&page={page}"
        )
        payload = fetch_json_with_retries(url, retries=retries, timeout=timeout)
        if not isinstance(payload, list) or not payload:
            break
        header = payload[0] if isinstance(payload[0], dict) else {}
        if page == 1:
            meta_out = {
                "last_updated": header.get("lastupdated"),
                "source_id": str(header["sourceid"]) if header.get("sourceid") is not None else None,
            }
            try:
                total_pages = max(1, int(header.get("pages", 1)))
            except (TypeError, ValueError):
                total_pages = 1
        rows = payload[1] if len(payload) > 1 and isinstance(payload[1], list) else []
        all_rows.extend(rows)
        page += 1

    return all_rows, meta_out


def normalize_observations(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_year: dict[int, float | None] = {}
    for row in rows:
        date_raw = row.get("date")
        if date_raw is None:
            continue
        try:
            year = int(date_raw)
        except (TypeError, ValueError):
            continue
        val = row.get("value")
        by_year[year] = float(val) if val is not None else None
    return [{"year": y, "value": by_year[y]} for y in sorted(by_year)]


def write_json_atomic(target: Path, data: dict[str, Any]) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{target.stem}_", suffix=".tmp", dir=str(target.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
            fh.write("\n")
        os.replace(tmp_name, target)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def main() -> int:
    current_year = datetime.now(timezone.utc).year
    parser = argparse.ArgumentParser(description="Update Central America indicators from the World Bank API.")
    parser.add_argument("--start", type=int, default=2010, help="Start year (default: 2010).")
    parser.add_argument("--end", type=int, default=current_year, help=f"End year (default: {current_year}).")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Output JSON path.")
    parser.add_argument("--retries", type=int, default=4, help="Max retries per failed request (default: 4).")
    parser.add_argument("--timeout", type=int, default=45, help="HTTP timeout in seconds (default: 45).")
    parser.add_argument("--delay", type=float, default=0.35, help="Delay between requests in seconds (default: 0.35).")
    parser.add_argument("--no-preserve", action="store_true", help="Do not keep previous observations on failure.")
    parser.add_argument("--strict", action="store_true", help="Exit with code 1 if any series fails.")
    parser.add_argument("--dry-run", action="store_true", help="Fetch and print summary without writing output.")
    args = parser.parse_args()

    if args.start > args.end:
        print(f"ERROR: --start ({args.start}) cannot be greater than --end ({args.end}).", file=sys.stderr)
        return 2
    if args.retries < 0:
        print("ERROR: --retries cannot be negative.", file=sys.stderr)
        return 2

    countries = load_countries()
    existing = load_existing(args.output) if not args.no_preserve else {}
    existing_countries = existing.get("countries", {}) if isinstance(existing.get("countries"), dict) else {}

    out: dict[str, Any] = {
        "metadata": {
            "title": "Atlas of Innovation — Central America",
            "version": "0.2.0",
            "source": "World Bank Indicators API",
            "api_endpoint": API_BASE,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "period": {"start": args.start, "end": args.end},
            "notes": "Latest available observations; gaps remain null and are not treated as zero.",
            "source_last_updated": None,
            "summary": {},
        },
        "countries": {code: {"indicators": {}} for code in countries},
    }

    batch_expr = ";".join(countries)
    country_set = set(countries)
    source_dates: list[str] = []
    failed_series = 0
    preserved_series = 0
    non_null_total = 0
    rows_total = 0
    series_with_data = 0

    print(
        f"Fetching {len(INDICATORS)} indicators for {len(countries)} countries "
        f"({args.start}-{args.end}) via batch API..."
    )

    for indicator, meta in INDICATORS.items():
        grouped: dict[str, list[dict[str, Any]]] = {c: [] for c in countries}
        errors: dict[str, str] = {}
        ind_meta: dict[str, Any] = {}

        try:
            rows, ind_meta = fetch_indicator_records(
                batch_expr,
                indicator,
                args.start,
                args.end,
                retries=args.retries,
                timeout=args.timeout,
            )
            for row in rows:
                iso3 = str(row.get("countryiso3code") or "").strip().upper()
                if iso3 in country_set:
                    grouped[iso3].append(row)
            if ind_meta.get("last_updated"):
                source_dates.append(str(ind_meta["last_updated"]))
            count_nonnull = sum(1 for r in rows if r.get("value") is not None)
            print(f"OK   {indicator}: {len(rows)} rows, {count_nonnull} non-null observations")
        except Exception as batch_exc:
            print(f"WARN {indicator} batch failed ({batch_exc}); falling back to per-country requests...")
            for code in countries:
                try:
                    rows, c_meta = fetch_indicator_records(
                        code,
                        indicator,
                        args.start,
                        args.end,
                        retries=max(1, args.retries // 2),
                        timeout=args.timeout,
                    )
                    grouped[code] = rows
                    if c_meta.get("last_updated"):
                        source_dates.append(str(c_meta["last_updated"]))
                        ind_meta["last_updated"] = c_meta["last_updated"]
                    count_nonnull = sum(1 for r in rows if r.get("value") is not None)
                    print(f"  OK   {code} {indicator}: {count_nonnull} observations")
                except Exception as exc:
                    errors[code] = str(exc)
                    print(f"  WARN {code} {indicator}: {exc}")
                time.sleep(args.delay)

        for code in countries:
            entry: dict[str, Any] = {
                "name": meta["name"],
                "source": meta["source"],
                "unit": meta["unit"],
                "dimension": meta["dimension"],
            }
            if ind_meta.get("last_updated"):
                entry["source_last_updated"] = str(ind_meta["last_updated"])

            if code in errors:
                failed_series += 1
                prev = (
                    existing_countries.get(code, {})
                    .get("indicators", {})
                    .get(indicator, {})
                )
                prev_obs = prev.get("observations") if isinstance(prev, dict) else None
                if isinstance(prev_obs, list) and any(o.get("value") is not None for o in prev_obs):
                    entry["observations"] = prev_obs
                    entry["stale"] = True
                    entry["error"] = errors[code]
                    preserved_series += 1
                else:
                    entry["observations"] = []
                    entry["error"] = errors[code]
            else:
                entry["observations"] = normalize_observations(grouped[code])

            obs = entry["observations"]
            non_null = sum(1 for o in obs if o.get("value") is not None)
            rows_total += len(obs)
            non_null_total += non_null
            if non_null > 0:
                series_with_data += 1

            out["countries"][code]["indicators"][indicator] = entry

        time.sleep(args.delay)

    if source_dates:
        out["metadata"]["source_last_updated"] = max(source_dates)

    series_total = len(countries) * len(INDICATORS)
    out["metadata"]["summary"] = {
        "countries": len(countries),
        "indicators": len(INDICATORS),
        "series_total": series_total,
        "series_with_data": series_with_data,
        "series_failed": failed_series,
        "series_preserved": preserved_series,
        "non_null_observations": non_null_total,
        "total_rows": rows_total,
    }

    print(
        f"\nSummary: {series_with_data}/{series_total} series with data, "
        f"{non_null_total} non-null observations, {failed_series} failed"
        + (f" ({preserved_series} preserved)" if preserved_series else "")
    )
    if out["metadata"]["source_last_updated"]:
        print(f"World Bank dataset last updated: {out['metadata']['source_last_updated']}")

    if args.dry_run:
        print("Dry run: no file written.")
    else:
        write_json_atomic(args.output, out)
        print(f"Wrote {args.output}")

    if args.strict and failed_series > 0:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
