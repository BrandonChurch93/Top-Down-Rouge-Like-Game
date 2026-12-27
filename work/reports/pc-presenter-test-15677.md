# Wide keyboard hand test

On 4856b606 the full file passed 82 of 83 cases. At Text 100 the first resting hand lacked the level pill because the test omitted the presenter route that supplies the twelve HUD slots.

The keyboard helper now passes `'presenter', false` to `bound` as in `game.ts` without a controller. All 83 cases passed, including both hands at Text 100, 125 and 150. Plan values and TypeScript passed. No assertions or game code changed. This checks composition, not browser pixels.
