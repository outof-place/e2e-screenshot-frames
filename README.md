# Screenshots of pages with cross-site frames in `@e2e-dev/web`

Two `screen.screenshot()` calls that `@e2e-dev/web` 0.18 nightly (`0.18.0-nightly-20261217143832`, with
`e2e` `0.27.0-nightly-20261217143832`) refuses with `POLICY_DENIED`, on Chromium with site isolation
(`--site-per-process`, the default on Linux; `chromium.mjs` starts it and the config attaches with
`web({ connect })`).

```sh
npm install
npm run serve &   # three sites: localhost:4801, 127.0.0.1:4802, [::1]:4803
CHROMIUM=/path/to/chrome-headless-shell npx e2e run --retries 0
```

1. `a page with a busy widget frame`: a third-party frame whose script keeps it busy for longer than the 2 s the
   engine gives a frame to place its masks.

   ```
   POLICY_DENIED: a frame on the page could not be masked, so the screenshot is withheld
   ```

2. `the next page after one with a nested widget frame`: the screenshot of the page with the nested frame passes; the
   one of the next page, which has no frame at all, is refused, and so is every later screenshot in that tab.

   ```
   POLICY_DENIED: a document on the page could not be read to check what its masks cover, so the screenshot is withheld
   ```

3. `a page whose main thread is busy for 2500 ms`: the page itself runs a long task right before the screenshot. The
   main document's masks are placed by a script in that document, which waits for the task, and the engine gives it the
   same 2 s as a frame; past them the whole screenshot is refused, though the call itself still has its timeout left.
   With 1500 ms the same screenshot passes.

   ```
   POLICY_DENIED: the main document could not be masked, so the screenshot is withheld
   ```

