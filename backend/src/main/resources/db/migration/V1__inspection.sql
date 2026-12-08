create table inspection (
    inspection_month date     not null check (extract(day from inspection_month) = 1), -- YV_KUUPAEV "2025-10" → 2025-10-01; day is always 1
    inspection_type  text,              -- YLEVAATUSLIIK
    decision         text,              -- YLEVAATUSOTSUS
    faults           text,              -- RIKKED as in the file, e.g. "OV:100103882;OV:100104012"
    vehicle_id       integer,           -- SOIDUK_ID; unique only within one year's file
    first_reg_year   smallint,          -- ESMANE_REG_AASTA
    make             text,              -- MARK as in the file
    model            text,              -- MUDEL as in the file
    category         text     not null, -- KATEGOORIA: M1 or M1G
    body_type        text               -- KERETYYP
);
create index inspection_month_idx on inspection (inspection_month);
