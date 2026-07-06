# Architecture

The template separates the reusable "studio wrapper" from any particular image
stack.

## Layers

- **Dashboard server:** `src/server.mjs` serves the browser UI and JSON API.
- **Config loader:** `src/config.mjs` reads `studio.config.json` or the example
  config.
- **Service manager:** `src/service-manager.mjs` runs whole-stack actions or
  per-service process commands, probes health endpoints, and stores local PIDs
  under `.studio/state.json`.
- **Browser UI:** `public/*` renders status cards and action buttons.
- **Launcher:** `src/cli.mjs` starts the dashboard, runs actions, and installs a
  macOS `.app` wrapper.

## Runtime Model

```text
User
  -> Unified Image Studio dashboard
    -> /api/status
    -> /api/action
      -> whole-stack supervisor command
      -> or per-service start/stop commands
        -> ComfyUI
        -> gateway/API
        -> mobile workflow UI
        -> native sidecars
```

## Configuration Contract

Each service can define:

- `id`
- `name`
- `role`
- `url`
- `healthUrl`
- `cwd`
- `start`
- `stop`

Whole-stack `actions` take precedence over per-service commands. This lets an
existing supervisor such as `zimage-stack`, `docker compose`, `launchctl`, or a
custom shell script own process lifecycle while this repo owns the product UI.

## What To Customize

- Replace `public/*` with a richer React/Next/Tauri/Electron frontend.
- Add typed engine adapters in `src/adapters/`.
- Add a model registry and downloader.
- Add auth, profiles, update channels, logs, and crash reports.
- Replace macOS-only installer output with Windows/Linux package scripts.

