// Wrapper around the PokeAPI REST API with built-in response caching
import { resolveObjectURL } from "node:buffer";
import { Cache } from "./Cache.js";

export class PokeAPI {
    private static readonly baseURL = "https://pokeapi.co/api/v2";
    #cache = new Cache(5000); // cache responses for 5 seconds

    // fetches a paginated list of location areas; uses pageURL if provided
    async fetchLocations(pageURL?: string): Promise<ShallowLocations> {
        // pageURL is undefined when fetching the first page, so ?? falls back to the base endpoint
        const url: string = pageURL ?? `${PokeAPI.baseURL}/location-area`;
        const cached = this.#cache.get<ShallowLocations>(url);
        if (cached) return cached; // guard: skip network call if result is already cached
        const resp = await fetch(url);

        if (!resp.ok) // guard: non-2xx status means the request failed
            throw new Error("Failed to fetch data");
        const parsed: ShallowLocations = await resp.json();
        this.#cache.add(url, parsed);
        return parsed;
    }

    // fetches detailed data for a single location area by name
    async fetchLocation(locationName: string): Promise<Location> {
        const url = `${PokeAPI.baseURL}/location-area/${locationName}`;
        const cached = this.#cache.get<Location>(url);
        if (cached) return cached; // guard: skip network call if result is already cached
        const resp = await fetch(url);

        if (!resp.ok) // guard: non-2xx status means the request failed
            throw new Error("Failed to fetch data");
        const parsed: Location = await resp.json();
        this.#cache.add(url, parsed);
        return parsed;
    }

    // fetches a pokemon by name, returning its stats used for catch calculations
    async fetchPokemon(pokeName: string) {
        const url: string = `${PokeAPI.baseURL}/pokemon/${pokeName}`;
        const cached = this.#cache.get<Pokemon>(url);

        if (cached) return cached; // guard: skip network call if result is already cached
        const resp = await fetch(url);

        if (!resp.ok) // guard: non-2xx status means the request failed
            throw new Error("Failed to fetch data");
        const parsed: Pokemon = await resp.json();
        this.#cache.add(url, parsed);
        return parsed;
    }
}

export type ShallowLocations = {
    count: number;
    next: string | null;
    prev: string | null;
    results: ShallowLocationRes[];
}
export type ShallowLocationRes = {
    name: string;
    url: string;
}
export type Location = {
  id: number;
  name: string;
  game_indices: {
    game_index: number;
    generation: { name: string; url: string };
  }[];
  encounter_method_rates: {
    encounter_method: { name: string; url: string };
    version_details: {
      rate: number;
      version: { name: string; url: string };
    }[];
  }[];
  location: {
    name: string;
    url: string;
  };
  names: {
    name: string;
    language: { name: string; url: string };
  }[];
  pokemon_encounters: {
    pokemon: {
      name: string;
      url: string;
    };
    version_details: {
      version: { name: string; url: string };
      max_chance: number;
      encounter_details: {
        min_level: number;
        max_level: number;
        condition_values: { name: string; url: string }[];
        chance: number;
        method: { name: string; url: string };
      }[];
    }[];
  }[];
}

export type Pokemon = {
    id: number;
    name: string;
    base_experience: number;
}