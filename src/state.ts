// Global app state and initialization
import { stdin, stdout } from "node:process";
import { createInterface, type Interface } from "node:readline";
import { commandCatch, commandExit, commandExplore, commandHelp, commandInspect, commandMap, commandMapb, commandPok } from "./commands.js";
import { PokeAPI, Pokemon } from "./PokeAPI.js";

// holds everything the REPL and commands need at runtime
export type State = {
    rl: Interface // readline interface
    commands: Record<string, CLIcommand>;
    api: PokeAPI;
    nextLocationsURL: string | undefined; // pagination cursor — next page
    prevLocationsURL: string | undefined; // pagination cursor — previous page
    pokedex: Record<string, Pokemon>; // pokemon caught this session
}

// shape of a single registered CLI command
export type CLIcommand = {
    name: string;
    description: string;
    callback: (state: State, ...args: any[]) => Promise<void>;
};

// builds the initial State with a fresh readline interface and API client
export function initState(): State {
    const rl = createInterface({
        input: stdin,
        output: stdout,
        prompt: 'Pokedex > ',
    })

    return {
        rl: rl,
        commands: getCommands(),
        api: new PokeAPI(),
        nextLocationsURL: undefined,
        prevLocationsURL: undefined,
        pokedex: {},
    }
}

export function getCommands(): Record<string, CLIcommand> {
  return {
    exit: {
      name: "exit",
      description: "Exits the pokedex",
      callback: commandExit,
    },
    help: {
        name: "help",
        description: "showing help screen",
        callback: commandHelp
    },
    map: {
        name: "map",
        description: "displays the names of 20 location areas in the Pokemon world. Each subsequent call to map should display the next 20 locations, and so on",
        callback: commandMap
    },
    mapb: {
        name: "mapb",
        description: "similar to the map command, however, instead of displaying the next 20 locations, it displays the previous 20 locations. It's a way to go back",
        callback: commandMapb
    },
    explore: {
        name: "explore",
        description: "takes the name of a location area as an argument",
        callback: commandExplore,
    },
    catch: {
        name: "catch",
        description: "catch some pokemon",
        callback: commandCatch,
    },
    inspect: {
        name: "inspect",
        description: "gather pokemon data",
        callback: commandInspect
    },
    pokedex: {
        name: "pokdex",
        description: "show caught pokemon names",
        callback: commandPok
    }
  };
}