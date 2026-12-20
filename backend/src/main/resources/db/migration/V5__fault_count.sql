create table fault_count (
    make                text    not null,
    model               text    not null,
    make_slug           text    not null,
    model_slug          text    not null,
    inspection_year     integer not null,
    vehicle_age         integer not null,
    code                text    not null,
    vehicles_with_fault integer not null,
    primary key (make, model, inspection_year, vehicle_age, code)
);
create index fault_count_slugs on fault_count (make_slug, model_slug);
