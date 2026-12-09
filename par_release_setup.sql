-- Liberação pelo parágrafo: libera até a lição onde está o parágrafo em que o aluno parou (dez 2026).
create table if not exists public.lesson_starts (lesson int primary key, first_par int not null);
insert into public.lesson_starts values (1,1),(2,10),(3,17),(4,24),(5,30),(6,36),(7,43),(8,49),(9,55),(10,61),(11,68),(12,77),(13,82),(14,88),(15,95),(16,100),(17,105),(18,111),(19,116),(20,122),(21,128),(22,134),(24,146),(25,152),(26,159),(27,165),(28,171),(29,177),(30,183),(31,189),(32,195),(33,200),(34,206),(35,212),(36,218),(37,224),(38,229),(39,235),(40,241),(41,247),(42,253),(43,259),(44,265),(45,270),(46,276),(47,282),(48,287),(49,293),(50,300),(51,306),(52,312),(53,319),(54,325),(55,332),(56,339),(57,345),(58,352),(59,359),(60,365),(61,371),(62,378),(63,385),(64,391),(65,398),(66,404),(67,409),(68,415),(69,422),(70,429),(71,435),(72,440),(73,446),(74,452),(75,458),(76,464),(77,470),(78,475),(79,482),(80,488),(81,495),(82,502),(83,508),(84,514),(85,521),(86,527),(87,534),(88,540),(89,546),(90,552),(91,558),(92,565),(93,570),(94,576),(95,582),(96,588),(97,594),(99,607),(100,613),(101,619),(102,625),(103,632),(104,639),(105,644),(106,650),(107,655),(108,661),(109,668),(110,674),(111,680),(112,686),(113,693),(114,699),(115,706),(116,713),(117,719),(118,725),(119,732),(120,739),(121,747),(122,753),(123,761),(124,768),(125,774),(126,781),(127,788),(128,794),(129,801),(130,808),(131,814),(132,820),(133,826),(134,833),(135,840),(136,846),(137,853),(138,860),(139,867),(140,874),(141,881),(142,888),(143,895),(144,901),(145,907),(146,914),(147,921),(148,927),(149,933),(150,941),(151,947),(152,954),(153,961),(154,969),(155,976),(156,984),(157,991),(158,997),(159,1005),(160,1012),(161,1019),(162,1025),(163,1032),(164,1039),(165,1046),(166,1052),(167,1058),(168,1065),(169,1072),(170,1078),(171,1084),(172,1091),(173,1098),(174,1104),(175,1111),(176,1117),(177,1127),(178,1135),(179,1143),(180,1151),(181,1160),(182,1169),(183,1178),(184,1185),(185,1195),(186,1204),(187,1213),(188,1220),(189,1229),(190,1239),(191,1247),(192,1254),(193,1263),(194,1273),(195,1282),(196,1290),(197,1299),(198,1306),(199,1315),(200,1325),(201,1333),(202,1344),(203,1353),(204,1362),(205,1370),(206,1379) on conflict (lesson) do update set first_par = excluded.first_par;
alter table public.lesson_starts enable row level security;
create or replace function public.lesson_of_par(p int) returns int language sql stable set search_path to 'public' as $$
  select max(lesson) from public.lesson_starts where first_par <= p
$$;

create or replace function public.plan_auto_calc() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare par int := case when (new.data->'currentPosition'->>'paragraph') ~ '^[0-9]+$' then (new.data->'currentPosition'->>'paragraph')::int end; st int := nullif(new.data->>'stage','')::int; lc int; pl int;
        second boolean := coalesce(new.data->>'sheetName','') ilike '%2nd%';
        fin boolean := coalesce((new.data->'currentPosition'->>'lessonFinished')::boolean,false);
begin
  if not second and par is not null and st is not null then
    select max(lesson) into lc from public.lesson_ends where stage < st or (stage = st and last_par <= par);
  elsif new.lesson is not null then lc := new.lesson - case when fin then 0 else 1 end; end if;
  pl := case when par is not null then public.lesson_of_par(par) end;
  update public.profiles set lessons_auto = case when new.lesson is null then null else greatest(new.lesson, pl) end, lc_auto = lc,
         lessons_upto = case when pl is not null and coalesce(lessons_upto,0) < pl then pl else lessons_upto end
   where id = new.user_id;
  return new;
end $$;

update public.profiles p set lessons_auto = greatest(p.lessons_auto, public.lesson_of_par((pp.data->'currentPosition'->>'paragraph')::int)),
       lessons_upto = greatest(p.lessons_upto, public.lesson_of_par((pp.data->'currentPosition'->>'paragraph')::int))
  from public.plan_progress pp where pp.user_id = p.id and p.lessons_auto is not null and (pp.data->'currentPosition'->>'paragraph') ~ '^[0-9]+$';
