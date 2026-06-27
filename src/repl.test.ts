import { cleanInput } from "./repl.js";
import {describe, expect, test} from "vitest"

describe.each([
    {
        input: "    hello world   ",
        expected: ["hello", "world"]
    }

])("cleanInput($input)", ({input, expected}) => {
    test(`Expected: ${expected}`, () => {
        const list = cleanInput(input);
        expect(list).toHaveLength(expected.length);
        for (const i in expected)
            expect(list[i]).toBe(expected[i]);
    })
})