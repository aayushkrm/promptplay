# Add a game

Send a pull request. Add your game to two files:

1. `games.json` — the file the site reads.
2. `README.md` — the table in the Games section.

Keep both entries the same. Keep the list in alphabetical order by title.

## `games.json` entry

Copy this shape. Replace the values with your values.

```json
{
  "title": "My Game",
  "description": "One or two sentences. Say what the player does.",
  "playUrl": "https://my-game.example.com",
  "sourceUrl": "https://github.com/me/my-game",
  "builtWith": ["Claude Code"],
  "genre": "Puzzle",
  "postUrl": "https://x.com/me/status/123"
}
```

- `title` — the name of the game.
- `description` — one or two short sentences.
- `playUrl` — the link where people play the game. The link must work.
- `thumbnail` — the image the site shows on the game card. Leave it out for a new game. A maintainer fills it in.
- `sourceUrl` — the code link. Use `null` if you have no code link.
- `builtWith` — the AI tools you used, such as `Claude`, `ChatGPT`, `Codex`, `Cursor`, or `Gemini`. Use an empty list `[]` if you do not state a tool.
- `genre` — one word, such as `Puzzle`, `Racing`, or `Shooter`.
- `postUrl` — the X or Reddit post for the game. Use `null` if you have no post link.

## Test your entry

1. Run `python3 -m http.server 8000`.
2. Open http://localhost:8000.
3. Search for your game title.
4. Click Play. Confirm the game loads.

## Rules

- The game must play in a browser.
- The game must be free to play, with no sign-up wall.
- AI must write most of the code.
- Do not add a game that is not yours, unless the maker shares the game in public.
