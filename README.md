# Salesforce Debug Log Tool

Chrome extension that injects a Salesforce debug log panel into authenticated Salesforce pages. The extension uses the current Salesforce session so it can access log resources without requiring additional login.

## Features

- View the most recent Apex debug logs.
- Search logs by request, location, status, or ID.
- Download selected log bodies as text files.
- Analyze log content for exceptions, fatal errors, SOQL, and DML activity.

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Build the extension:
   ```bash
   npm run build
   ```
3. Load the unpacked extension in Chrome:
   - Open `chrome://extensions`
   - Enable `Developer mode`
   - Click `Load unpacked`
   - Select this repository folder

## Development

- `npm run build` - bundles the TypeScript content script for Chrome.
- `npm run test` - runs unit tests.
- `npm run typecheck` - checks TypeScript types without emitting files.

## Notes

- The extension is configured to run only on Salesforce domains.
- It uses the current browser session to call Salesforce Tooling API endpoints.
- The code is modular and designed for easy extension.
