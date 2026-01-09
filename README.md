# YuiQuery Benchmark Extension

Chrome extension for conducting YuiQuery benchmarking studies. Replaces the Excel-based workflow with an integrated side panel that runs alongside YuiQuery.

## Features

- **Session Management**: Create, save, and resume benchmark sessions
- **Task Tracking**: Pre-defined task templates (Standard, Survival Analysis)
- **Trial Capture**: Record prompts, responses, and results for each trial
- **Timer**: Automatic time tracking per trial
- **Quick Evaluation**: One-click Pass/Fail/Partial buttons
- **Export**: JSON export (Excel coming soon)

## Installation

### Development

1. Install dependencies:
   ```bash
   cd yuiquery-benchmark-extension
   npm install
   ```

2. Generate icon PNGs (see `public/icons/README.md`):
   ```bash
   cd public/icons
   # Use ImageMagick or an online converter to create:
   # - icon-16.png
   # - icon-48.png
   # - icon-128.png
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Load the extension in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Production Build

```bash
npm run build
```

The built extension will be in the `dist` folder.

## Usage

1. Click the extension icon to open the side panel
2. Create a new benchmark session
3. Fill in participant and dataset information
4. Work through each task:
   - Click "+ Start First Trial" to begin
   - Paste your prompt and YuiQuery's response
   - Click Pass/Fail/Partial to evaluate
   - Add notes as needed
   - Complete the task evaluation
5. Export your session when done

## Project Structure

```
src/
├── background/          # Service worker
├── content/             # Content script (Phase 2)
├── shared/              # Shared types, utils, templates
│   ├── types/
│   ├── templates/
│   ├── utils/
│   └── constants/
└── sidepanel/           # React side panel app
    ├── components/
    │   ├── common/      # UI components
    │   └── layout/      # Layout components
    ├── pages/           # Page components
    ├── store/           # Zustand stores
    └── styles/
```

## Development Phases

- **Phase 1 (MVP)**: Manual capture, side panel UI, JSON export - COMPLETE
- **Phase 2**: Auto-capture via content script - PLANNED
- **Phase 3**: Excel export, custom templates - PLANNED
- **Phase 4**: Keyboard shortcuts, dark mode, analytics - PLANNED

## License

Proprietary - Yuimedi Inc.
