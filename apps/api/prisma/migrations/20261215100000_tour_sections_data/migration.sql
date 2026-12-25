-- Additive migration: structured section-by-section studio content for tour packages
ALTER TABLE "tour_packages" ADD COLUMN IF NOT EXISTS "start_point" VARCHAR(160);
ALTER TABLE "tour_packages" ADD COLUMN IF NOT EXISTS "end_point" VARCHAR(160);
ALTER TABLE "tour_packages" ADD COLUMN IF NOT EXISTS "altitude_key" VARCHAR(64);
ALTER TABLE "tour_packages" ADD COLUMN IF NOT EXISTS "weather_key" VARCHAR(64);
ALTER TABLE "tour_packages" ADD COLUMN IF NOT EXISTS "sections_data" JSONB;

ALTER TABLE "tour_itineraries" ADD COLUMN IF NOT EXISTS "max_altitude_m" INTEGER;
ALTER TABLE "tour_itineraries" ADD COLUMN IF NOT EXISTS "walking_hours" VARCHAR(64);
