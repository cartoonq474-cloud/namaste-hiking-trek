-- Additive migration: structured section-by-section content matching regional hub page layout (e.g. /everest-region-treks)
ALTER TABLE "regions" ADD COLUMN IF NOT EXISTS "sections_data" JSONB;
