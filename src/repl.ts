// Read-Eval-Print Loop — reads user input and dispatches commands
import {createInterface} from 'node:readline';
import {stdin, stdout} from 'node:process';
import { type CLIcommand, getCommands, initState, type State } from './state.js';

const state: State = initState();
const commands: Record<string, CLIcommand> = getCommands();

export function startREPL() {
    state.rl.prompt()

    state.rl.on('line', async (line) => {
        const inpList: string[] = cleanInput(line);
        if (inpList.length == 0 || inpList[0] == "") {
            state.rl.prompt()
            return
        }
        const command = inpList[0];
        // look up and run the matching command, passing remaining tokens as args
        if (commands[command]) {
            try {
                const resp = await commands[command].callback(state, ...inpList.slice(1));

            } catch (e) {

            }
        } else
            console.log("Unknown command")
        state.rl.prompt();
    })
}

// trims, lowercases, and splits a raw input line into tokens
export function cleanInput(inp: string): string[] {
    var list: string[] = inp.trim().split(" ").map(e => e.toLowerCase());
    return list;
}