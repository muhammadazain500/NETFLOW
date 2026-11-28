CREATE TABLE datasets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    source_type TEXT NOT NULL CHECK (source_type IN ('offline', 'demo')),
    format TEXT NOT NULL CHECK (format IN ('pcap', 'csv', 'synthetic')),
    imported_at INTEGER NOT NULL,
    valid_count INTEGER NOT NULL CHECK (valid_count BETWEEN 0 AND 100000),
    rejected_count INTEGER NOT NULL CHECK (rejected_count >= 0),
    start_time INTEGER,
    end_time INTEGER,
    byte_basis TEXT NOT NULL CHECK (byte_basis IN ('reported', 'IP-layer', 'synthetic-defined')),
    record_kind TEXT NOT NULL CHECK (record_kind IN ('packet', 'flow')),
    demo_version TEXT UNIQUE,
    seed INTEGER,
    CHECK ((start_time IS NULL AND end_time IS NULL AND valid_count = 0)
        OR (start_time IS NOT NULL AND end_time IS NOT NULL AND end_time >= start_time AND valid_count > 0)),
    CHECK ((source_type = 'demo' AND format = 'synthetic' AND demo_version IS NOT NULL AND seed IS NOT NULL)
        OR (source_type = 'offline' AND format != 'synthetic' AND demo_version IS NULL AND seed IS NULL))
) STRICT;

CREATE TABLE records (
    id INTEGER PRIMARY KEY,
    dataset_id TEXT NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    start_time INTEGER NOT NULL,
    end_time INTEGER NOT NULL CHECK (end_time >= start_time),
    src_ip TEXT NOT NULL,
    dst_ip TEXT NOT NULL,
    src_port INTEGER CHECK (src_port BETWEEN 0 AND 65535),
    dst_port INTEGER CHECK (dst_port BETWEEN 0 AND 65535),
    protocol INTEGER NOT NULL CHECK (protocol BETWEEN 0 AND 255),
    bytes INTEGER NOT NULL CHECK (bytes BETWEEN 0 AND 9007199254740991),
    packets INTEGER NOT NULL CHECK (packets BETWEEN 0 AND 9007199254740991)
) STRICT;

CREATE INDEX records_time ON records(dataset_id, start_time, id);
CREATE INDEX records_protocol ON records(dataset_id, protocol, start_time);
CREATE INDEX records_src ON records(dataset_id, src_ip, start_time);
CREATE INDEX records_dst ON records(dataset_id, dst_ip, start_time);

CREATE TABLE imports (
    id TEXT PRIMARY KEY,
    dataset_id TEXT REFERENCES datasets(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    format TEXT,
    created_at INTEGER NOT NULL,
    finished_at INTEGER,
    status TEXT NOT NULL CHECK (status IN ('queued', 'parsing', 'ready', 'failed')),
    file_bytes INTEGER NOT NULL CHECK (file_bytes >= 0),
    bytes_read INTEGER NOT NULL DEFAULT 0 CHECK (bytes_read BETWEEN 0 AND file_bytes),
    valid_count INTEGER NOT NULL DEFAULT 0 CHECK (valid_count >= 0),
    rejected_count INTEGER NOT NULL DEFAULT 0 CHECK (rejected_count >= 0),
    warning_counts TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(warning_counts) AND json_type(warning_counts) = 'object'),
    warning_samples TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(warning_samples) AND json_type(warning_samples) = 'array' AND json_array_length(warning_samples) <= 20),
    error_code TEXT,
    CHECK ((status = 'ready') = (dataset_id IS NOT NULL)),
    CHECK ((status IN ('ready', 'failed')) = (finished_at IS NOT NULL))
) STRICT;

CREATE INDEX imports_dataset ON imports(dataset_id);
CREATE INDEX imports_created ON imports(created_at, id);

CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    source_label TEXT NOT NULL,
    mode TEXT NOT NULL CHECK (mode IN ('live', 'replay')),
    status TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    ended_at INTEGER CHECK (ended_at >= started_at),
    retention_until INTEGER CHECK (retention_until > started_at),
    dataset_id TEXT REFERENCES datasets(id) ON DELETE CASCADE,
    byte_basis TEXT NOT NULL,
    origin TEXT NOT NULL,
    approved_policy_ref TEXT,
    end_reason TEXT,
    summary TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(summary) AND json_type(summary) = 'object'),
    CHECK ((mode = 'live' AND dataset_id IS NULL AND origin = 'live'
            AND approved_policy_ref IS NOT NULL AND length(trim(approved_policy_ref)) > 0
            AND retention_until IS NOT NULL
            AND status IN ('waiting', 'active', 'disconnected', 'completed', 'error'))
        OR (mode = 'replay' AND dataset_id IS NOT NULL AND origin IN ('offline', 'demo')
            AND approved_policy_ref IS NULL AND retention_until IS NULL
            AND status IN ('ready', 'playing', 'paused', 'completed', 'error'))),
    CHECK ((status IN ('completed', 'error')) = (ended_at IS NOT NULL))
) STRICT;

CREATE INDEX sessions_dataset ON sessions(dataset_id);
CREATE INDEX sessions_retention ON sessions(retention_until);
CREATE INDEX sessions_started ON sessions(started_at, id);

CREATE TABLE session_metrics (
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    window_start INTEGER NOT NULL,
    window_end INTEGER NOT NULL CHECK (window_end > window_start),
    bytes INTEGER NOT NULL CHECK (bytes BETWEEN 0 AND 9007199254740991),
    packets INTEGER NOT NULL CHECK (packets BETWEEN 0 AND 9007199254740991),
    protocol_totals TEXT CHECK (protocol_totals IS NULL OR (json_valid(protocol_totals) AND json_type(protocol_totals) = 'array')),
    endpoint_count INTEGER CHECK (endpoint_count BETWEEN 0 AND 9007199254740991),
    PRIMARY KEY (session_id, window_start, window_end)
) STRICT;

CREATE TRIGGER metrics_live_insert BEFORE INSERT ON session_metrics
WHEN (SELECT mode FROM sessions WHERE id = NEW.session_id) != 'live'
BEGIN
    SELECT RAISE(ABORT, 'live session required');
END;

CREATE TRIGGER metrics_immutable BEFORE UPDATE ON session_metrics
BEGIN
    SELECT RAISE(ABORT, 'window is immutable');
END;

CREATE TABLE preferences (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    byte_units TEXT NOT NULL DEFAULT 'SI' CHECK (byte_units IN ('SI', 'IEC')),
    rate_units TEXT NOT NULL DEFAULT 'bit/s' CHECK (rate_units IN ('bit/s', 'B/s')),
    timezone TEXT NOT NULL DEFAULT 'UTC',
    refresh_seconds INTEGER NOT NULL DEFAULT 2 CHECK (refresh_seconds IN (1, 2, 5, 10)),
    row_density TEXT NOT NULL DEFAULT 'comfortable' CHECK (row_density IN ('compact', 'comfortable')),
    retention_days INTEGER NOT NULL DEFAULT 0 CHECK (retention_days BETWEEN 0 AND 9007199254740991)
) STRICT;

INSERT INTO preferences (id) VALUES (1);

CREATE TRIGGER live_retention_insert BEFORE INSERT ON sessions
WHEN NEW.mode = 'live' AND (
    (SELECT retention_days FROM preferences WHERE id = 1) = 0 OR
    NEW.retention_until > NEW.started_at + 86400000000 * (SELECT retention_days FROM preferences WHERE id = 1)
)
BEGIN
    SELECT RAISE(ABORT, 'live retention exceeds workspace preference');
END;

CREATE TRIGGER session_identity_update BEFORE UPDATE OF mode, started_at, approved_policy_ref, origin, dataset_id ON sessions
BEGIN
    SELECT RAISE(ABORT, 'session identity is immutable');
END;

CREATE TRIGGER live_deadline_update BEFORE UPDATE OF retention_until ON sessions
WHEN NEW.mode = 'live' AND NEW.retention_until > OLD.retention_until
BEGIN
    SELECT RAISE(ABORT, 'live retention cannot be extended');
END;
