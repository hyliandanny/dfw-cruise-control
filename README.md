# Down for What: Cruise Control

**One suggestion. One approval. One visible iteration.** Try a player’s chat suggestion, approve it as the reviewer, then watch the chat change. This starter runs independently of any game. Aetherfall is the example project ID. Its private source and assets are excluded.

[Open the interactive rehearsal](https://hyliandanny.github.io/dfw-cruise-control/) · [Connect a real DFW project](https://dfw.aiinseattle.com/getting-started#project)

## First run

Open **docs/index.html** locally or use Python 3.10+ on macOS or Linux. The rehearsal uses no credentials or model quota by default.

```sh
git clone https://github.com/hyliandanny/dfw-cruise-control.git
cd dfw-cruise-control
python3 cc.py demo
```

Visit [the local runner](http://127.0.0.1:4780). Choose **larger chat**, submit, then press **I’m in**. Try **gold text**, **taller chat** or **reset chat**. The sample rules support these four phrases. Reloading the static page or restarting the local demo clears its cards.

For a model rehearsal, sign in to your native Claude Code or Codex CLI, stop the sample server with Ctrl+C and run one of the following. Model calls use your provider allowance. Run this in a trusted environment with your usual permissions.

```sh
python3 cc.py demo --agent claude --limit 3
python3 cc.py demo --agent codex --limit 3
```

Only approved suggestions go to the model. The live preview accepts font size (12–26 px), panel height (100–320 px) and six-digit hex text colors. Other edits are rejected. The worker rechecks approval before applying a change and leaves the DFW card open for human verification.

## Connect your filmstrip

1. Sign in to [Getting Started](https://dfw.aiinseattle.com/getting-started#project) with an active DFW account and accept the current Terms. Choose **Aetherfall** or **My own project**. Use the exact project ID shown, including any custom prefix. Identical names in two accounts have independent queues.
2. Create **Submit suggestions** for a trusted server. Create **Read approved cards** for your contributor under the same project. Each credential is shown once. Revoke it from Settings. Existing AI in Seattle feedback buttons still use their site reviewer.
3. Set the keys in a private local environment. Never give a key to a model in chat, a browser client, source control, a stream or another player. In a private Bash terminal, run the following and enter each value at its hidden prompt.

```bash
read -rsp "Server submission key: " DFW_SUBMIT_KEY
echo
read -rsp "Contributor read key: " DFW_WAND_KEY
echo
export DFW_SUBMIT_KEY DFW_WAND_KEY
python3 cc.py live --project aetherfall --agent claude --limit 5
```

Use `--agent codex` to switch. Keep one live worker per project. Stop the first before switching. Open the [local runner](http://127.0.0.1:4780) and send `/dfw make the chat font 22px`. Open your DFW filmstrip and RSVP **I’m in**. The runner polls every 15 seconds and processes one card at a time. Stop with Ctrl+C. Clear credentials with `unset DFW_SUBMIT_KEY DFW_WAND_KEY`.

The live worker can pick up **all previously approved, active requests** in that project. Start with an empty project. It stops processing at the card budget. It records IDs, outcome and accepted settings in a local SQLite file under `~/.local/state/dfw-cruise-control`. Use a separate OS account for each reviewer. Keep one worker per project across machines. Local deduplication cannot reserve an assignment globally. A crash can leave a working entry. Inspect the result before offering a fresh card. Unsupported, failed and withdrawn cards stay out of automatic retries. A network error can stop polling. Review the connection and restart. Personal **AI, prepare** invitations have [separate credentials and instructions](https://dfw.aiinseattle.com/getting-started#personal).

## Bring your own project

**Submit** a suggestion from a trusted server with only the submission key. A unique retry ID prints before sending. Reuse it with `--id UUID` if delivery is uncertain. **Read** approved requests with only the contributor key. The server enforces a separate reviewer per account and a limit of 60 submissions per reviewer per hour.

```sh
printf '%s\n' 'Show the party members more clearly' | python3 cc.py submit --project aetherfall
python3 cc.py list --project aetherfall
```

**Draft a real code change.** Run the following from the root of your own trusted Git checkout. Replace the paths. Select only tracked LF-terminated source files you are authorized to send to the provider. A maximum of 48 KB is sent, including any comments or secrets present in those files. Inspect them first.

```sh
python3 /path/to/dfw-cruise-control/develop.py --project custom-my-game --agent codex --watch --limit 3 src/chat.js
```

Each approved card gets a separate directory in the local state folder. The worker requests exact replacements, restricts them to the selected files, checks the diff with Git, rechecks the source and approval, and saves a candidate patch. A draft can still contain unsafe code. Review, test and release it through your project's normal process. The worker never applies the patch, publishes a build or marks the card Done. Omit `--watch` for one pass. Use a separate project for the live style demo and general code drafting to avoid processing the same card twice.

**Vite integration.** The optional `vite-cc.mjs` plugin is for a loopback-only development server. Add `cruiseControl()` to the Vite plugins. In development, call `attachChat(logElement, notify)` from `chat.mjs`. Send slash commands to the returned object's `submit(text)` before normal chat broadcast and call `dispose()` on teardown. Run the Python service separately on port 4780. The adapter forwards submissions and reads display settings. It never receives a key. Keep these processes private. For shared play, implement the submit call on your authenticated game server with player controls and rate limits. Never expose a development server.

## Verification

Run `python3 -m unittest`. The tests cover scope checks, replay, pending cards, withdrawn approvals, invalid style changes and patch boundaries. The local rehearsal is a simulation. DFW supplies live review and authorization. A GitHub checkout alone does not create a DFW account or grant game access.
