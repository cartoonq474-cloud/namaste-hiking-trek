-- Additive migration: structured section-by-section content matching trek detail page layout
ALTER TABLE "trekking_packages" ADD COLUMN IF NOT EXISTS "sections_data" JSONB;
