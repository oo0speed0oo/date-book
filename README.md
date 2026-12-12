# Date Book 📘

A planner dashboard that my staff and I use every day. It is one web page (no build step, no framework) that sits on top of **Google Calendar and Google Tasks**, adds the things those apps don't have, and stores everything in **your own Google account**. English and Japanese.

**▶ [Try the demo](https://212english.com/portfolio/datebook-demo.html)**: the real app with made-up data and a fake Google backend. Nothing is saved or sent anywhere. · **[User guide](docs/user-guide.html)** (English and 日本語)

![Today](screenshots/today.jpg)

> All names, events, tasks and numbers in the screenshots and the demo are made up.

## What it does

| | |
|---|---|
| **Today** | Schedule, tasks grouped by overdue, today and this week, a Top 3, bills due soon, countdowns, notes and habits on one screen. |
| **Calendar** | Month, week, day, agenda, 30-day timeline and a year heatmap, reading and writing your real Google Calendar. Japanese holidays and rokuyo. |
| **Tasks** | Your Google Tasks plus priority, categories, estimates, status, repeats, "can't start until", subtasks and tags. List, board, matrix and archive views. |
| **Focus** | Pomodoro and stopwatch timers that log time against a task. |
| **Habits and goals** | Monthly habit grid with streaks, goals with milestones, a daily log (mood, water, sleep, exercise, gratitude). |
| **Work** | Instagram post planner (idea → editing → scheduled → posted) and a monthly curriculum planner for a teacher. |
| **Life** | Bills and subscriptions, a monthly budget, shopping and packing lists, contacts with birthdays, a weekly meal plan. |
| **Money between us** | A running ledger of who owes whom, shared through a Google Calendar. |
| **AI capture** | Paste a chat or email. An AI finds the dates, tasks and bills in it, and you confirm each one before anything is saved. |
| **Sharing** | Private by default. Shared calendars show other people's changes in an activity bell, and they can send you to-dos that appear at the top of Today. |

More screenshots: [calendar](screenshots/calendar-week.jpg) · [tasks board](screenshots/tasks-board.jpg) · [matrix](screenshots/tasks-matrix.jpg) · [habits](screenshots/habits.jpg) · [bills](screenshots/life-bills.jpg) · [stats](screenshots/stats.jpg) · [AI capture](screenshots/ai-capture.jpg) · [日本語](screenshots/today-ja.jpg) · [phone](screenshots/phone-today.jpg) · themes: [Kawaii](screenshots/theme-kawaii.jpg), [Dark](screenshots/theme-hud.jpg)

## How it is built

- **One file:** `index.html` holds the HTML, CSS and JavaScript (about 2,500 lines, plain JavaScript, no dependencies). A web manifest and a small service worker make it installable as a phone app.
- **Sign-in:** Google Identity Services (OAuth in the browser). The page calls the Google Calendar, Tasks and Drive REST APIs directly with the user's own token.
- **Where data lives:** events in Google Calendar, tasks in Google Tasks, and everything Google has no place for (priority, categories, habits, notes, bills, and so on) in **one hidden JSON file in the user's own Google Drive** (`appDataFolder`, which only this app can open). **Nothing is stored on the web server.** Changes from two devices are merged by per-item timestamps.
- **AI capture:** the page sends the pasted text to a small server file (`ai.php`) that checks the Google token, limits use per person per day, and calls the Gemini API. The API key stays on the server. See [`ai.example.php`](ai.example.php).
- **Offline and speed:** the last data is cached in the browser, so the page opens at once and syncs in the background. Tokens renew quietly, and the page asks the user to reconnect only if that fails.
- **English and Japanese** all through, with `tt('English', '日本語')` strings next to the code that uses them.

### Testing it without Google

`demo/` is the real app with Google's sign-in script swapped for [`demo/mock-google.js`](demo/mock-google.js). The mock answers the Calendar, Tasks and Drive calls from a small in-memory store of made-up data, so the whole app can be clicked through with no account. It was also used to take every screenshot here. Rebuild it with:

```bash
python3 tools/make_demo.py
python3 -m http.server 8000        # then open http://localhost:8000/demo/
```

## Set up your own copy

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project and turn on the **Google Calendar API**, **Google Tasks API** and **Google Drive API**.
2. Create an **OAuth client ID** of type *Web application* and add your site's address under *Authorized JavaScript origins*.
3. Put the client ID in `index.html`, replacing `PASTE_YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com` (a client ID is public by design; there is no client secret in this app).
4. Upload `index.html`, `manifest.json`, `sw.js` and the icons to a folder on any web host over HTTPS.
5. Optional, for AI capture: copy `ai.example.php` to `ai.php` and `ai-config.example.php` to `ai-config.php`, then add your Gemini key and the Google accounts allowed to use it. **Never commit `ai.php` or `ai-config.php`** (they are in `.gitignore`).
6. While the Google app is in *Testing* mode, add each person under *Test users*. Publishing the app removes the weekly re-approval.

People who use it get the [user guide](docs/user-guide.html).

**About the companions:** the small characters on the Today page are matched to people by their Google first name (`compWho()` in `index.html`). The names in this public copy (Alex, Sam, Riley) are made up. Change them for your own team.

## What I would do next

- Split `index.html` into modules (it works, but a 2,500-line file is hard to test).
- Write automated tests around the merge logic and the date handling.
- Let the money ledger handle more than two people.

## Honest notes

- `ai.example.php` is a reference version I wrote to match what the page sends and expects. The live one on my site is not in this repository because it sits next to a secret key, and this example has not been run against the live Gemini service.
- It runs on one site with two daily users. It is not a product.

## License

MIT, see [LICENSE](LICENSE).

---
Built by [Michael Placido](https://github.com/oo0speed0oo) · [Portfolio](https://212english.com/portfolio/recruiter.html)
