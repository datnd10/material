begin;

do $$
declare
  scratch_id uuid;
begin
  select id into strict scratch_id
  from public.subjects
  where lower(btrim(title)) = 'scratch';

  if (
    select count(*)
    from public.modules
    where subject_id = scratch_id
      and (position, upper(btrim(title))) in ((1, 'SB'), (2, 'SA'), (3, 'SI'))
  ) <> 3 then
    raise exception 'Môn Scratch cần có đúng thứ tự học phần: 1 - SB, 2 - SA, 3 - SI.';
  end if;

  with lesson_seed (module_position, lesson_position, title) as (
    values
      (1, 1, 'Miễn dịch thần kỳ (Phần 1)'),
      (1, 2, 'Miễn dịch thần kỳ (Phần 2)'),
      (1, 3, 'Giao thông an toàn (Phần 1)'),
      (1, 4, 'Giao thông an toàn (Phần 2)'),
      (1, 5, 'Hà Nội 1972 (Phần 1)'),
      (1, 6, 'Hà Nội 1972 (Phần 2)'),
      (1, 7, 'Hà Nội 1972 (Phần 3)'),
      (1, 8, 'Công xưởng phát minh'),
      (1, 9, 'Dự án của em (Phần 1)'),
      (1, 10, 'Dự án của em (Phần 2)'),
      (1, 11, 'Dự án của em (Phần 3)'),
      (1, 12, 'Luyện tập thuyết trình'),
      (1, 13, 'Nghiệm thu sản phẩm'),
      (1, 14, 'Thuyết trình cuối khóa'),
      (3, 1, 'Làm quen với Microbit'),
      (3, 2, 'Game với Microbit'),
      (3, 3, 'Cảm biến trên Microbit (Phần 1)'),
      (3, 4, 'Cảm biến trên Microbit (Phần 2)'),
      (3, 5, 'Kiểm tra giữa khóa'),
      (3, 6, 'Cánh cửa thông minh (PHẦN 1)'),
      (3, 7, 'Cánh cửa thông minh (PHẦN 2)'),
      (3, 8, 'Cánh cửa thông minh (PHẦN 3)'),
      (3, 9, 'Kiểm tra cuối khóa'),
      (3, 10, 'Dự án của em'),
      (3, 11, 'Dự án của em'),
      (3, 12, 'Dự án của em'),
      (3, 13, 'Demo sản phẩm'),
      (3, 14, 'Triển lãm sản phẩm')
    union all
    select 2, number, 'Buổi ' || number
    from generate_series(1, 14) as number
  )
  insert into public.lessons (module_id, position, title, published)
  select modules.id, lesson_seed.lesson_position, lesson_seed.title, true
  from lesson_seed
  join public.modules
    on modules.subject_id = scratch_id
    and modules.position = lesson_seed.module_position
  on conflict (module_id, position) do nothing;

exception
  when no_data_found then
    raise exception 'Chưa tìm thấy môn Scratch.';
  when too_many_rows then
    raise exception 'Có nhiều môn cùng tên Scratch. Hãy xác định đúng môn trước khi chạy migration.';
end;
$$;

commit;
