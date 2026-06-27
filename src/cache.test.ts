import { Cache } from "./Cache.js";
import { test, expect } from "vitest";

const LOCATION_URL = "https://pokeapi.co/api/v2/location-area";
const LOCATION_AREA_URL = "https://pokeapi.co/api/v2/location-area/canalave-city-area";

function makeCache() {
  return new Cache(500);
}

test.concurrent("get returns undefined for missing key", () => {
  const cache = makeCache();
  expect(cache.get(LOCATION_URL)).toBe(undefined);
  cache.stopReapLoop();
});

test.concurrent("get returns value immediately after add", () => {
  const cache = makeCache();
  cache.add(LOCATION_URL, "locations");
  expect(cache.get(LOCATION_URL)).toBe("locations");
  cache.stopReapLoop();
});

test.concurrent("add overwrites existing key", () => {
  const cache = makeCache();
  cache.add(LOCATION_URL, "first");
  cache.add(LOCATION_URL, "second");
  expect(cache.get(LOCATION_URL)).toBe("second");
  cache.stopReapLoop();
});

test.concurrent("different keys are independent", () => {
  const cache = makeCache();
  cache.add(LOCATION_URL, "locations");
  cache.add(LOCATION_AREA_URL, "canalave");
  expect(cache.get(LOCATION_URL)).toBe("locations");
  expect(cache.get(LOCATION_AREA_URL)).toBe("canalave");
  cache.stopReapLoop();
});

test.concurrent("entry is reaped after interval expires", async () => {
  const cache = makeCache();
  cache.add(LOCATION_URL, "locations");
  await new Promise((resolve) => setTimeout(resolve, 500 * 2));
  expect(cache.get(LOCATION_URL)).toBe(undefined);
  cache.stopReapLoop();
});
