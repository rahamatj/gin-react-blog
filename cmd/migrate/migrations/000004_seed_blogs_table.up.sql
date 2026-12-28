INSERT INTO blogs (title, category_id, created_at)
VALUES
    ('The rooms that help us think more clearly', (SELECT id FROM categories WHERE title = 'Design'), '2026-06-18 00:00:00'),
    ('Why honest materials still matter', (SELECT id FROM categories WHERE title = 'Architecture'), '2026-06-12 00:00:00'),
    ('A slower way to move through the day', (SELECT id FROM categories WHERE title = 'Wellbeing'), '2026-06-04 00:00:00'),
    ('The notebook as a place to wander', (SELECT id FROM categories WHERE title = 'Creative Practice'), '2026-05-28 00:00:00'),
    ('What makes a studio feel generous?', (SELECT id FROM categories WHERE title = 'Culture'), '2026-05-19 00:00:00'),
    ('The quiet usefulness of less', (SELECT id FROM categories WHERE title = 'Design'), '2026-05-11 00:00:00');
