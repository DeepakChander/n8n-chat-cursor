## n8n Dev‑Link

A developer‑friendly CLI to manage n8n workflows directly from your terminal: upload, list, activate/deactivate, execute, and rename — locally or on a remote n8n instance.

### Key Features
- Upload JSON workflows from disk to your n8n instance
- Always create new workflows with `--create-new` (fresh IDs every time)
- Rename, activate/deactivate, and execute workflows
- Interactive mode: omit `--id` to pick from a list
- Target any instance via `.env` or `--base-url`/`--api-key`
- CI/CD friendly; simple commands for automation

### Requirements
- Node.js 18+
- An n8n instance (local or remote) with an API key

---

## Project Structure
```text
n8n-dev-link/
  ├─ bin/
  │  └─ n8n-dev-link              # Optional global entry (uses dist/index.js)
  ├─ src/
  │  ├─ commands/                 # CLI subcommands (upload, rename, execute, etc.)
  │  ├─ utils/                    # api client, config loader, logger, validators
  │  ├─ index.ts                  # CLI entrypoint (Commander)
  │  ├─ debug.ts                  # Debug helper: env + connectivity checks
  │  └─ test-connection.ts        # Simple connectivity test
  ├─ workflows/                   # Example JSON workflows (local convention)
  ├─ package.json
  ├─ tsconfig.json
  └─ README.md
```

---

## Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd n8n-dev-link

# Install dependencies
npm install

# (Optional) Build for production
npm run build

# (Optional) Link globally to use the bin script
npm link
```

---

## Configuration (.env)
Create a `.env` file in the project root:

```env
# Local n8n example
N8N_BASE_URL=http://localhost:5678
N8N_API_KEY=your-local-api-key

# Optional: where your workflow JSON files live
DEFAULT_WORKFLOW_FOLDER=./workflows
```

Remote server example:
```env
N8N_BASE_URL=https://n8n.1to10x.ai
N8N_API_KEY=your-remote-api-key
```

Tips:
- Do not commit `.env` to version control; add it to `.gitignore`.
- You can override `.env` per‑command using flags: `--base-url` and `--api-key`.

---

## Quick Start

- Upload (updates by name if it exists, else creates):
```bash
npm run upload -- --file ./workflows/MyWorkflow.json
```

- Always create a new workflow (fresh ID):
```bash
# Use a custom name
npm run upload -- --file ./workflows/Amazing.json --name "Amazing Workflow" --create-new

# Or derive the name from the filename (no --name needed)
npm run upload -- --file ./workflows/Amazing.json --create-new
```

- List workflows (shows IDs and status):
```bash
npm run list
```

- Activate a workflow:
```bash
# Provide an ID
npm run activate -- --id "YOUR_WORKFLOW_ID"

# Or omit --id to pick from an interactive list
npm run activate
```

- Deactivate a workflow:
```bash
npm run deactivate -- --id "YOUR_WORKFLOW_ID"
# or
npm run deactivate
```

- Execute a workflow:
```bash
npm run execute -- --id "YOUR_WORKFLOW_ID"
# or
npm run execute
```

- Rename a workflow:
```bash
npm run rename -- --id "YOUR_WORKFLOW_ID" --name "New Workflow Name"
# or interactively
npm run rename
```

Notes for npm‑run CLI flags:
- Use a single `--` to separate npm from your script flags.
- Example (Windows PowerShell):
```powershell
npm run upload -- --file ".\workflows\Amazing.json" --name "Amazing Workflow" --create-new
```

---

## Target a Different n8n Instance

Use `.env` (recommended):
```env
N8N_BASE_URL=https://n8n.1to10x.ai
N8N_API_KEY=your-api-key
```
Then run normally:
```bash
npm run upload -- --file ./workflows/Deepak.json
```

Or override per command:
```bash
npm run list -- --base-url "https://n8n.1to10x.ai" --api-key "YOUR_API_KEY"
```

---

## Commands

All commands support `--base-url` and `--api-key` to override `.env`.

- Upload a workflow
```bash
npm run upload -- --file ./workflows/Workflow.json [--name "Name"] [--create-new]
```
Behavior:
- If `--name` isn’t provided, the CLI uses `name` from JSON; if missing, falls back to the filename.
- With `--create-new`, the CLI skips the “find by name” check and always creates a fresh workflow (new ID).

- List workflows
```bash
npm run list
```

- Activate / Deactivate
```bash
npm run activate -- --id "WORKFLOW_ID"
npm run deactivate -- --id "WORKFLOW_ID"
# If --id is omitted, an interactive selector is shown
```

- Execute
```bash
npm run execute -- --id "WORKFLOW_ID"
# If --id is omitted, an interactive selector is shown
```

- Rename
```bash
npm run rename -- --id "WORKFLOW_ID" --name "New Name"
# If --id or --name is omitted, you will be prompted interactively
```

---

## Scripts

- `npm run dev` — run the CLI in dev mode with ts‑node
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run compiled output (`dist/index.js`)
- `npm run upload` — upload a workflow
- `npm run list` — list workflows
- `npm run activate` — activate a workflow
- `npm run deactivate` — deactivate a workflow
- `npm run execute` — execute a workflow
- `npm run rename` — rename a workflow
- `npm run test-connection` — quick connectivity check
- `npm run debug` — diagnose env and API access

---

## CI/CD Usage

Example GitHub Actions step:
```yaml
- name: Upload n8n workflow
  run: |
    echo "N8N_BASE_URL=${{ secrets.N8N_BASE_URL }}" >> .env
    echo "N8N_API_KEY=${{ secrets.N8N_API_KEY }}" >> .env
    npm ci
    npm run upload -- --file ./workflows/Production.json --create-new
```

---

## Debugging & Troubleshooting

- Quick environment and connectivity check:
```bash
npm run debug
```

Common issues:
- “ts‑node is not recognized” → Run `npm install` to install dev dependencies.
- “request/body must NOT have additional properties” → Ensure your workflow JSON has only n8n‑supported top‑level fields.
- “request/body/active is read‑only” → Upload ignores `active`; activate after upload.
- “PATCH method not allowed” → The client falls back to `PUT` automatically.
- “API endpoint not found” → Multiple execution endpoints are tried; verify `N8N_BASE_URL` and your n8n version.
- “Cannot read properties of undefined (reading 'name')” → The client now guards result shapes; verify API key and server response.

---

## Security
- Keep your API keys in `.env`. Do not commit them.
- Rotate API keys regularly and scope them appropriately on your n8n instance.

## License
MIT