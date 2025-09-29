# Progress Tracker (Static Web App)

A lightweight, single-page app to add items, mark them done, and see progress. Data is stored locally in your browser via `localStorage`.

## Features
- Add, edit, delete items
- Toggle items completed/incomplete
- Progress bar with totals, completed, and remaining counts
- Filters: All, Active, Completed
- Clear completed items
- Activity log for add/rename/complete/delete events
- Responsive and accessible UI

## Structure
```
progress-tracker/
  index.html
  styles/
    styles.css
  scripts/
    app.js
  assets/
```

## Getting Started
Open `index.html` in your browser.

On Windows PowerShell from the project root:
```powershell
Start-Process .\progress-tracker\index.html
```

## Persistence
Data persists in `localStorage` under keys:
- `progress-tracker:items:v1`
- `progress-tracker:activity:v1`
- `progress-tracker:filter:v1`

## Notes
- No build step or dependencies required.
- To reset, clear your browser site data or the keys above.


