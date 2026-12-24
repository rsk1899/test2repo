CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE places (
  id           BIGSERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  city         TEXT NOT NULL,
  area         TEXT,
  address      TEXT,
  location     GEOGRAPHY(Point, 4326),
  category     TEXT NOT NULL CHECK (category IN ('Street food','Local meals','Restaurant','Cafe','Bakery','Dessert')),
  speciality   TEXT,
  source_url   TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('unverified','pending','verified','rejected')),
  checked_on   DATE,
  UNIQUE (city, name)
);
CREATE INDEX places_location_idx ON places USING GIST (location);
