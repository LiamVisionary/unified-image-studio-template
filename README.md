# Unified Image Studio Template

A small, configurable starter repo for shipping one local image-generation app
that supervises multiple internal services: ComfyUI, a gateway/API, a mobile
workflow UI, model managers, and native sidecars.

The template is intentionally generic. It does not include private workflows,
model weights, tokens, Tailnet IPs, or hard-coded local paths from any one
machine. Fork it, copy `studio.config.example.json` to `studio.config.json`, and
replace the service commands with your own stack.

## What You Get

- A local dashboard with service health, start/restart/stop controls, and raw
  service metadata.
- A config-driven service manifest.
- Optional whole-stack actions for existing supervisors such as `zimage-stack`.
- A fallback per-service process launcher for simpler stacks.
- A macOS `.app` installer for double-click launching.
- A tiny adapter surface that people can extend without adopting one specific
  backend.

## Quickstart

```bash
cp studio.config.example.json studio.config.json
npm test
npm run doctor
npm run start
```

Open the dashboard at:

```text
http://127.0.0.1:4888
```

Install a local macOS app launcher:

```bash
npm run install:macos
```

The generated app lives at:

```text
~/Applications/Unified Image Studio.app
```

## Configure Your Own Stack

Edit `studio.config.json`.

Use `actions` when you already have a whole-stack supervisor:

```json
{
  "actions": {
    "start": ["zimage-stack", "start"],
    "stop": ["zimage-stack", "stop"],
    "restart": ["zimage-stack", "restart"]
  }
}
```

Use per-service `start` commands when the template should start each process:

```json
{
  "services": [
    {
      "id": "comfyui",
      "name": "ComfyUI",
      "healthUrl": "http://127.0.0.1:8188/system_stats",
      "start": ["python3", "main.py", "--listen", "127.0.0.1", "--port", "8188"],
      "cwd": "/path/to/ComfyUI"
    }
  ]
}
```

## Scripts

```bash
npm run start          # start stack, serve dashboard, open browser
npm run serve          # serve dashboard only
npm run status         # print service status JSON
npm run doctor         # check config and paths
npm run install:macos  # create ~/Applications/Unified Image Studio.app
npm test              # run template tests
```

## Repository Goals

This repo is for people who want to build their own unified image studio without
starting from a private one-off script.

Good modifications:

- Add your own engine adapter.
- Replace the dashboard with React, Next.js, Tauri, or Electron.
- Add model-download manifests.
- Add workflow/project libraries.
- Package platform-specific runtimes.

Avoid putting these in git:

- Model weights.
- API tokens.
- Private workflow JSON.
- User output folders.
- Machine-specific Tailnet IPs.

## License

License is intentionally left as `UNLICENSED` in `package.json` until you choose
the distribution terms for your fork.

