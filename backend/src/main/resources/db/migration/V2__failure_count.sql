create table failure_count (
    make            text    not null,
    model           text    not null,
    inspection_year integer not null,
    vehicle_age     integer not null,
    vehicles        integer not null,
    failed_vehicles integer not null,
    primary key (make, model, inspection_year, vehicle_age)
);
