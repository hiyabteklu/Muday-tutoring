insert into public.levels (code,name_en,sort) values ('kg','Kindergarten',0);
insert into public.levels (code,name_en,sort) select 'g'||i, 'Grade '||i, i from generate_series(1,12) i;
insert into public.levels (code,name_en,sort) values ('freshman','University Freshman',13),('tvet','TVET',14),('adult','Adult',15);
insert into public.subject_categories (name_en) values ('Core'),('Languages'),('Test Prep'),('Culture'),('Diaspora'),('Skills'),('Special Needs');
