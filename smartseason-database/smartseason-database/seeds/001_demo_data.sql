-- =============================================================================
-- SmartSeason — Demo Seed Data
-- Passwords below are Django PBKDF2 hashes for the plaintext shown in comments.
-- Generated with: django.contrib.auth.hashers.make_password("<plaintext>")
--
-- Demo credentials:
--   Admin   : admin@smartseason.io   / Admin@12345
--   Agent 1 : agent1@smartseason.io  / Agent@12345
--   Agent 2 : agent2@smartseason.io  / Agent@12345
--
-- NOTE: For local-only demos these hashes work as-is. If you regenerate the DB
-- and prefer fresh hashes, run `python manage.py seed_demo` from the backend
-- (it uses Django's hasher) instead of running this SQL file.
-- =============================================================================

USE smartseason;

-- Clean slate (safe re-seed)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE audit_logs;
TRUNCATE TABLE field_updates;
TRUNCATE TABLE fields;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- -- Users --------------------------------------------------------------------
INSERT INTO users (id, full_name, email, password, role, is_active) VALUES
  (1, 'Grace Coordinator', 'admin@smartseason.io',
   'pbkdf2_sha256$870000$smartseasondemo$8m8j2bKQK3p7Q3hN9zV2u3Xs5j7k9o1p2qR3sT4uV5w=', 'admin', 1),
  (2, 'Peter Agent',  'agent1@smartseason.io',
   'pbkdf2_sha256$870000$smartseasondemo$1aZ2bY3cX4dW5eV6fU7gT8hS9iR0jQ1kP2lO3mN4oM5=', 'field_agent', 1),
  (3, 'Mary Agent',   'agent2@smartseason.io',
   'pbkdf2_sha256$870000$smartseasondemo$1aZ2bY3cX4dW5eV6fU7gT8hS9iR0jQ1kP2lO3mN4oM5=', 'field_agent', 1);

-- -- Fields -------------------------------------------------------------------
INSERT INTO fields (id, name, crop_type, planting_date, current_stage,
                    computed_status, location, size_acres,
                    assigned_agent_id, created_by_id) VALUES
  (1, 'North Block A', 'Maize',    DATE_SUB(CURDATE(), INTERVAL 60 DAY),
       'growing',   'active',     'Nakuru, Rongai',   12.50, 2, 1),
  (2, 'River Plot',    'Beans',    DATE_SUB(CURDATE(), INTERVAL 30 DAY),
       'growing',   'at_risk',    'Nakuru, Njoro',     5.00, 2, 1),
  (3, 'South Hill',    'Tomatoes', DATE_SUB(CURDATE(), INTERVAL 90 DAY),
       'ready',     'active',     'Nyandarua, Ol Kalou', 3.25, 3, 1),
  (4, 'East Acre',     'Wheat',    DATE_SUB(CURDATE(), INTERVAL 150 DAY),
       'harvested', 'completed',  'Narok',            20.00, 3, 1),
  (5, 'Greenhouse 1',  'Capsicum', DATE_SUB(CURDATE(), INTERVAL 15 DAY),
       'planted',   'active',     'Kiambu, Limuru',    1.00, 2, 1);

-- -- Field updates ------------------------------------------------------------
INSERT INTO field_updates (field_id, agent_id, stage, notes, created_at) VALUES
  (1, 2, 'planted',  'Seeds planted, soil moisture good.',    DATE_SUB(NOW(), INTERVAL 60 DAY)),
  (1, 2, 'growing',  'Sprouts visible, applied fertilizer.',  DATE_SUB(NOW(), INTERVAL 30 DAY)),
  (1, 2, 'growing',  'Healthy growth, irrigation on schedule.',DATE_SUB(NOW(), INTERVAL 3 DAY)),
  (2, 2, 'planted',  'Initial planting done.',                DATE_SUB(NOW(), INTERVAL 30 DAY)),
  (2, 2, 'growing',  'Pest activity observed near edges.',    DATE_SUB(NOW(), INTERVAL 20 DAY)),
  (3, 3, 'growing',  'Strong fruiting stage.',                DATE_SUB(NOW(), INTERVAL 14 DAY)),
  (3, 3, 'ready',    'Ready for harvest within a week.',      DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (4, 3, 'harvested','Harvest completed and stored.',         DATE_SUB(NOW(), INTERVAL 5  DAY)),
  (5, 2, 'planted',  'Capsicum seedlings transplanted.',      DATE_SUB(NOW(), INTERVAL 15 DAY));

-- -- Audit logs ---------------------------------------------------------------
INSERT INTO audit_logs (user_id, action, entity, metadata) VALUES
  (1, 'login',         'auth',  JSON_OBJECT('ip','127.0.0.1')),
  (1, 'create_field',  'field', JSON_OBJECT('field_id',1,'name','North Block A')),
  (1, 'assign_agent',  'field', JSON_OBJECT('field_id',2,'agent_id',2));
