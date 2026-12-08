create table inspection (
    inspection_month date     not null check (extract(day from inspection_month) = 1),
    inspection_type  text,
    decision         text,
    faults           text,
    vehicle_id       integer,
    first_reg_year   smallint,
    make             text,
    model            text,
    category         text     not null,
    body_type        text
);
create index inspection_month_idx on inspection (inspection_month);
