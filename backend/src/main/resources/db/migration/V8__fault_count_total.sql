create table fault_count_total (
    inspection_year     integer not null,
    code                text    not null,
    vehicle_age         integer not null,
    vehicles_with_fault bigint  not null,
    primary key (inspection_year, code, vehicle_age)
);
insert into fault_count_total (inspection_year, code, vehicle_age, vehicles_with_fault)
select inspection_year, code, vehicle_age, sum(vehicles_with_fault)
from fault_count
group by inspection_year, code, vehicle_age;
