-- Seed default availability (9 AM - 5 PM, Monday to Friday)

INSERT OR IGNORE INTO default_availability (day_of_week, start_time, end_time, is_available) VALUES
(1, '09:00', '12:00', 1), -- Monday morning
(1, '13:00', '17:00', 1), -- Monday afternoon
(2, '09:00', '12:00', 1), -- Tuesday morning
(2, '13:00', '17:00', 1), -- Tuesday afternoon
(3, '09:00', '12:00', 1), -- Wednesday morning
(3, '13:00', '17:00', 1), -- Wednesday afternoon
(4, '09:00', '12:00', 1), -- Thursday morning
(4, '13:00', '17:00', 1), -- Thursday afternoon
(5, '09:00', '12:00', 1), -- Friday morning
(5, '13:00', '17:00', 1); -- Friday afternoon
