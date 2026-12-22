create table imported_file (
    name        text        primary key,
    sha256      text        not null,
    imported_at timestamptz not null
);
