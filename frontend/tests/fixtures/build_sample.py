"""Build the Phase 2 response fixture from the three v2 hand-check records."""
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import sys

OUTPUT = Path(__file__).resolve().parents[2] / "src" / "api" / "sample.json"
A, B, C = "192.0.2.1", "192.0.2.2", "192.0.2.3"
ROWS = [(0, 2, A, B, 6, 1000, 2), (4, 5, B, A, 6, 500, 1), (8, 10, A, C, 17, 500, 1)]


def timestamp(second):
    instant = datetime(2026, 1, 1, tzinfo=timezone.utc) + timedelta(seconds=second)
    return instant.isoformat(timespec="milliseconds").replace("+00:00", "Z")


def make_sample():
    records = []
    for start, end, src, dst, proto, size, packets in ROWS:
        records.append(dict(time=timestamp(start), end=timestamp(end), src=src, dst=dst,
                            protocol=proto, bytes=size, packets=packets))
    total = sum(row["bytes"] for row in records)
    first = min(row[0] for row in ROWS)
    last = max(row[1] for row in ROWS)
    duration = last - first
    width = 2
    buckets = []
    for start in range(first, last, width):
        end = min(start + width, last)
        size = sum(row[5] for row in ROWS if start <= row[0] < end)
        buckets.append(dict(start=start, end=end, bps=size * 8 / (end - start)))
    summary = dict(bytes=total, packets=sum(row["packets"] for row in records),
                   endpoints=len({ip for row in records for ip in (row["src"], row["dst"])}),
                   count=len(records), seconds=duration, bps=total * 8 / duration)
    shares = {name: 100 * sum(row["bytes"] for row in records if row["protocol"] == number) / total
              for name, number in [("TCP", 6), ("UDP", 17), ("ICMP", 1), ("Other", None)]}
    return dict(records=records, summary=summary, shares=shares, buckets=buckets)


if __name__ == "__main__":
    content = json.dumps(make_sample(), indent=2) + "\n"
    if "--check" in sys.argv:
        if OUTPUT.read_text() != content:
            raise SystemExit("Regenerate the synthetic sample with build_sample.py")
    else:
        OUTPUT.write_text(content)
