# Rock Paper Scissors Game

A modern **Rock Paper Scissors** browser game with:

- Smooth animations
- AI difficulty levels (`Easy`, `Medium`, `Hard`)
- Round countdown (`3, 2, 1, SHOOT!`)
- Score tracking (You / AI / Draws)
- Reset score option
- Responsive UI

## Files

- `index.html` – Game structure
- `style.css` – Styling and animations
- `script.js` – Game logic and AI behavior

## How to Run

1. Open the project folder.
2. Double-click `index.html` **or** open it in your browser.
3. Start playing.

## Difficulty Logic

- **Easy**: mostly random, sometimes intentionally weak.
- **Medium**: mixed random + simple prediction from your last move.
- **Hard**: predicts your tendency using recent move frequency, with slight randomness.

## Controls

- Click `Rock`, `Paper`, or `Scissors` to play a round.
- Select difficulty from the dropdown.
- Click `Reset Score` to clear all scores.

## Notes

- No build tools required.
- Runs fully in the browser using plain HTML/CSS/JavaScript.
