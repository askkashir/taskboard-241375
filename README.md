# Summit task management and activity dashboard

**Kashir Waheed · Roll 241375 · Section B**  
Web Engineering and AI · Assignment 01 · Advanced React Component Architecture and State Management

## Open the dashboard

**Live site:** https://taskboard-241375.vercel.app

To run it locally, follow the steps under **Develop and test**. After `npm run build`, **dist/Taskboard.html** is a single file that opens directly in a modern browser. It contains the production JavaScript, React runtime, CSS and inline artwork, and needs no server, sign-in or remote assets. The separate dist/index.html entry is intended for an HTTP server.

Data is saved in the browser, per address. Browsers can restrict storage for files opened directly. If saving fails, Summit displays a warning and keeps working in memory.

## Try the main workflow

1. On a fresh profile, six sample tasks give a starting point. Four are pending and two are complete. The activity history starts empty.
2. Enter a name under **Quick add**, choose High, Medium or Low and press Enter or **Add task**. Names are trimmed, limited to 100 characters and must contain a visible character. New tasks appear first and clear the current filters.
3. Use a checkbox to complete or reopen a task. The progress bar and tab title always count the full list. The line below the rows counts the visible results.
4. Combine a status with a priority and a case-insensitive search. **Clear filters** resets all three. The pencil opens an editor. The bin opens a confirmation dialog.
5. Switch themes with the moon or sun button. **Activity** shows four recent operations. **View all** reveals up to 100 entries. A notification lasts about 2.6 seconds unless replaced by a newer one.

## Develop and test

The recorded environment used Node.js 22.23.4, npm 10.9.9, React and React DOM 18.3.1, Vite 5.4.21, the React plugin 4.7.0 and min-document 2.19.2. Direct versions are pinned in package.json, and package-lock.json fixes the rest.

Run the following commands from the project directory.

```sh
npm ci
npm run dev
```

Open the loopback address Vite prints. Stop it with Ctrl+C. Other commands work independently of the development server.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build dist/index.html and assets, then inline the same code and styles in dist/Taskboard.html. |
| `npm run preview` | Serve an existing build on loopback for local inspection. |
| `npm test` | Rebuild and run the Node test suite. |
| `sh scripts/record.sh` | Print the UTC timestamp, tool versions and complete test output on a POSIX shell. |

## Deployment

The live site is hosted on Vercel, which builds the project from the repository root. Generated files under dist are ignored by Git and rebuilt on each deployment.

| Setting | Value |
| --- | --- |
| Root directory | `.` |
| Framework | Vite |
| Node.js | 22.x |
| Package manager | npm with the included package-lock.json |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variables | None |

The build uses THIRD-PARTY-NOTICES.txt when generating the single-file copy. The app uses one page and has no server routes, database or API credentials. A different browser origin starts with its own data.

## Where to look in the source

| File under src | Responsibility |
| --- | --- |
| App.jsx | Owns tasks, filters, the active dialog and the latest operation. Derives visible tasks and totals separately. |
| components/functional/Header.jsx | Displays the date and consumes theme context through ThemeToggle. |
| components/functional/MetricsSummary.jsx | Draws progress from the full list and reads the theme for the landscape. |
| components/functional/TaskForm.jsx | Controls title, validation, priority and focus. The same form supports creation and editing. |
| components/functional/TaskList.jsx and TaskCard.jsx | Combine filters and map keyed items to memoized rows. Callback props deliver actions to App. |
| components/functional/TaskDialog.jsx and CardWrapper.jsx | Handle editing and delete confirmation, and wrap unrelated child content in a common section. |
| components/class/ActivityLogger.jsx | Uses class state, loads history on mount, stores each new operation on update and clears the timer on unmount. |
| context/ThemeContext.jsx and hooks/useStoredState.js | Share light or dark mode and synchronize task and theme state with local storage. |
| model.js and storage.js | Define record validation, filters, summary calculations and storage error handling. |

## Storage and privacy

Tasks, theme and activity are JSON values under `summit.tasks.v1`, `summit.theme.v1` and `summit.activity.v1`. An empty saved task list stays empty. Missing or invalid records fall back to defaults. Search text and filters reset after reload. Status and priority actions are logged, while search keystrokes are excluded. Deleted names can remain in activity until they age out. The dashboard has no backend, cross-device sync or automatic network requests.

## Verification

The recorded run on 24 December 2026 built 43 modules and passed **14 of 14 tests**. See [the captured output](evidence/test-run.txt) and the two test files. Four checks cover model and storage functions, one checks the standalone packaging, and nine run the bundled React client in Node with min-document, which supplies an in-memory DOM.

The production build was also checked in a Chromium-based browser on the same day:

- Blank names are rejected, and new tasks are trimmed, saved with their priority and shown first.
- Completing, editing and deleting tasks update the list, the counts and the tab title. Cancelling a deletion keeps the task.
- Status, priority and search filters work, and search text stays out of the activity history.
- Escape closes the edit dialog without saving.
- Tasks, activity and dark mode return after a reload without replaying a notification.
- At a 375 px wide viewport, a 100-character title wraps without horizontal overflow.

**Not yet checked:** Safari, Firefox, a physical phone, a full keyboard-only run and screen readers.
