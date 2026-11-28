# Hotkey Create Folders

Obsidian plugin for creating nested folders from a keyboard-friendly path prompt.

## Features

- Open the folder prompt from the Command Palette or a custom hotkey.
- Enter nested paths with `/`, for example `Projects/2026/Research`.
- See matching existing folders while typing.
- Navigate suggestions with `↑`/`↓`, complete with `Tab`, or create with `Enter`.
- Create all missing parent folders automatically.
- Validate invalid paths and prevent collisions with existing files.

## Installation

### From a local build

1. Install dependencies:

   ```bash
   npm install
   ```

2. Build the plugin:

   ```bash
   npm run build
   ```

3. Copy `main.js`, `manifest.json`, and `styles.css` into:

   ```text
   <vault>/.obsidian/plugins/hotkey-create-folders/
   ```

4. In Obsidian, enable **Hotkey Create Folders** under **Settings → Community plugins**.

### Development

Run a development build with an inline source map:

```bash
npm run dev
```

Run the tests:

```bash
npm test
```

## Usage

1. Open the Command Palette.
2. Run **Create folder**.
3. Type a folder path.
4. Press `Enter` to create the path, or use `Tab` to complete an existing folder suggestion.
5. Assign a hotkey to **Create folder** in **Settings → Hotkeys** for faster access.

## Requirements

- Obsidian 1.4.0 or newer.
- Node.js 18 or newer for building from source.

## License

No license has been specified yet.
