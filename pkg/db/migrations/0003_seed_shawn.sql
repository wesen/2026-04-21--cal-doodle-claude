-- 0003_seed_shawn.sql — fixture host so a fresh dev checkout has data.

INSERT INTO hosts (slug, name, email, initial, timezone, blurb) VALUES
    ('shawn', 'Shawn Chen', 'shawn@goodco.xyz', 'S', 'America/Los_Angeles',
     'Tell me when works in plain english, or pick a slot on the right.');

INSERT INTO event_types (host_id, slug, name, description, duration_mins, tone, location, is_default) VALUES
    ((SELECT id FROM hosts WHERE slug='shawn'), '15', 'Quick chat', 'Zoom · auto-confirm', 15, 'slate', 'zoom', 0),
    ((SELECT id FROM hosts WHERE slug='shawn'), '30', 'Standard',   'Zoom · auto-confirm', 30, 'ink',   'zoom', 1),
    ((SELECT id FROM hosts WHERE slug='shawn'), '45', 'Deep dive',  'Zoom · approval required', 45, 'moss', 'zoom', 0),
    ((SELECT id FROM hosts WHERE slug='shawn'), 'coffee', 'Coffee IRL', 'In person · SF only', 60, 'coral', 'in-person', 0);

INSERT INTO weekly_hours (host_id, day_of_week, enabled, start_min, end_min)
SELECT (SELECT id FROM hosts WHERE slug='shawn'), d, CASE WHEN d < 5 THEN 1 ELSE 0 END, 540, 1020
FROM (SELECT 0 AS d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
      UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6);

INSERT INTO availability_rules (host_id, text, tone, kind) VALUES
    ((SELECT id FROM hosts WHERE slug='shawn'), 'no meetings before 10am', 'slate', 'soft'),
    ((SELECT id FROM hosts WHERE slug='shawn'), 'fridays focus after 1pm', 'slate', 'soft'),
    ((SELECT id FROM hosts WHERE slug='shawn'), '15m buffer between meetings', 'moss', 'soft'),
    ((SELECT id FROM hosts WHERE slug='shawn'), 'weekends off unless urgent', 'moss', 'soft'),
    ((SELECT id FROM hosts WHERE slug='shawn'), 'away Apr 28–May 2', 'ochre', 'hard');
