-- Quick test of occupation endpoint
-- Run this after the database migration
SELECT 'Testing occupations table' as status;
SELECT COUNT(*) as occupation_count FROM occupations;
SELECT COUNT(*) as template_count FROM occupation_category_templates;
