create table fault (
    id        integer primary key,
    parent_id text,
    type      text    not null,
    code      text,
    name      text    not null
);
