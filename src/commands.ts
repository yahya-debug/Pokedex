// Command handlers — each function implements one REPL command
import { State } from "./state.js";

export async function commandExit(state: State): Promise<void> {
    console.log("Closing the Pokedex... Goodbye!")
    state.rl.close(); // close readline Interface before exitting
    process.exit(0);
}

// prints every registered command with its description
export async function commandHelp(state: State): Promise<void> {
    var out: string = "Welcome to the Pokedex!\nUsage:\n\n";
    for (const i in state.commands) {
        out += `${i}: ${state.commands[i].description}\n`;
    }
    console.log(out)

}

// fetches and displays the next page of location areas
export async function commandMap(state: State): Promise<void> {
    const data =  await state.api.fetchLocations(state.nextLocationsURL);

    // data.next/prev are string | null from the API; ?? converts null to undefined to match State's type
    state.nextLocationsURL = data.next ?? undefined;
    state.prevLocationsURL = data.prev ?? undefined;

    for (const area of data.results) {
        console.log(area.name);
    }
}

// fetches and displays the previous page of location areas
export async function commandMapb(state: State): Promise<void> {
    const data = await state.api.fetchLocations(state.prevLocationsURL);

    // same null→undefined coercion as commandMap
    state.nextLocationsURL = data.next ?? undefined;
    state.prevLocationsURL = data.prev ?? undefined;

    for (const area of data.results) {
        console.log(area.name);
    }
}

// lists all pokemon that can be encountered in the given location area
export async function commandExplore(state: State, name: string): Promise<void> {
    const data = await state.api.fetchLocation(name);

    console.log("Exploring pastoria-city-area...\nFound Pokemon:");
    for (const pok of data.pokemon_encounters)
        console.log(`  - ${pok.pokemon.name}`);
}

// attempts to catch a pokemon; success chance is based on its base_experience
export async function commandCatch(state: State, name: string): Promise<void> {
    const data = await state.api.fetchPokemon(name);
    if (!data) // guard: API returned nothing, bail early
        throw new Error("no Pokemon with this name");
    console.log(`Throwing a Pokeball at ${name}...`);
    const chance = Math.floor(Math.random() * 1000);

    if (chance > data.base_experience) {
        console.log(`${name} was caught!`);
        state.pokedex[name] = data;
    } else
        console.log(`${name} escaped!`);
}

// shows stats for a pokemon the user has already caught
export async function commandInspect(state: State, name: string): Promise<void> {
    if (!state.pokedex[name]) // guard: pokemon not in pokedex yet
        console.log("you have not caught that pokemon");
    else {
        const pok = state.pokedex[name];
        console.log(`Name: ${pok.name}\nExperience: ${pok.base_experience}`);
    }
}

// lists the names of all caught pokemon
export async function commandPok(state: State) {
    for (const k in Object.keys(state.pokedex))
        console.log(`  - ${k}`);
}