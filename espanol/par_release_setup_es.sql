-- Liberación por párrafo: libera hasta la lección donde está el párrafo en que el alumno paró (dic 2026).
create table if not exists public.lesson_starts (lesson int primary key, first_par int not null);
insert into public.lesson_starts values (1,1),(2,8),(3,15),(4,23),(5,31),(6,38),(7,45),(8,52),(9,58),(10,65),(11,70),(12,75),(13,80),(14,85),(15,90),(16,95),(17,101),(18,107),(19,113),(20,118),(21,123),(22,129),(23,134),(24,139),(25,145),(26,150),(27,155),(28,160),(29,165),(30,170),(31,175),(32,180),(33,185),(34,190),(35,196),(36,202),(37,208),(38,213),(39,219),(40,225),(41,231),(42,237),(43,243),(44,249),(45,255),(46,261),(47,267),(48,272),(49,278),(50,284),(51,290),(52,296),(53,302),(54,308),(55,316),(56,322),(57,328),(58,334),(59,340),(60,346),(61,353),(62,359),(63,365),(64,371),(65,377),(66,382),(67,388),(68,393),(69,398),(70,404),(71,411),(72,416),(73,422),(74,427),(75,434),(76,441),(77,446),(78,451),(79,456),(80,461),(81,467),(82,472),(83,477),(84,483),(85,489),(86,494),(87,501),(88,506),(89,513),(90,519),(91,524),(92,530),(93,537),(94,542),(95,547),(96,553),(97,561),(98,568),(99,572),(100,576),(101,582),(102,587),(103,592),(104,598),(105,602),(106,607),(107,613),(108,618),(109,625),(110,630),(111,635),(112,641) on conflict (lesson) do update set first_par = excluded.first_par;
alter table public.lesson_starts enable row level security;
create or replace function public.lesson_of_par(p int) returns int language sql stable set search_path to 'public' as $$
  select max(lesson) from public.lesson_starts where first_par <= p
$$;
create or replace function public.plan_auto_calc() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare par int := case when (new.data->'currentPosition'->>'paragraph') ~ '^[0-9]+$' then (new.data->'currentPosition'->>'paragraph')::int end; pl int;
begin
  pl := case when par is not null then public.lesson_of_par(par) end;
  update public.profiles set lessons_auto = case when new.lesson is null then null
    else greatest(new.lesson + case when coalesce((new.data->'currentPosition'->>'lessonFinished')::boolean,false) then 1 else 0 end, pl) end,
         lessons_upto = case when pl is not null and coalesce(lessons_upto,0) < pl then pl else lessons_upto end
  where id = new.user_id;
  return new;
end $$;
update public.profiles p set lessons_auto = greatest(p.lessons_auto, public.lesson_of_par((pp.data->'currentPosition'->>'paragraph')::int)),
       lessons_upto = greatest(p.lessons_upto, public.lesson_of_par((pp.data->'currentPosition'->>'paragraph')::int))
  from public.plan_progress pp where pp.user_id = p.id and p.lessons_auto is not null and (pp.data->'currentPosition'->>'paragraph') ~ '^[0-9]+$';
