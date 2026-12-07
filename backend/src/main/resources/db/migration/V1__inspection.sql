create table inspection (
    inspection_month date     not null check (extract(day from inspection_month) = 1), -- YV_KUUPAEV "2025-10" → 2025-10-01; day is always 1
    inspection_type  text     not null, -- YLEVAATUSLIIK
    decision         text     not null, -- YLEVAATUSOTSUS
    faults           text,              -- RIKKED as in the file, e.g. "OV:100103882;OV:100104012"
    vehicle_id       integer  not null, -- SOIDUK_ID; unique only within one year's file
    first_reg_year   smallint not null, -- ESMANE_REG_AASTA
    make             text     not null, -- MARK as in the file
    model            text     not null, -- MUDEL as in the file
    category         text     not null, -- KATEGOORIA: M1 or M1G
    body_type        text               -- KERETYYP
);
create index inspection_month_idx on inspection (inspection_month);
