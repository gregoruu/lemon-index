delete from failure_count;
alter table failure_count add column make_slug text not null;
alter table failure_count add column model_slug text not null;
create index failure_count_slugs on failure_count (make_slug, model_slug);
