# Snakes & Ladders — Board Club

A browser-based, two-player Snakes and Ladders game built with React and Tailwind CSS. Roll the dice, climb ladders, avoid snakes, and race to square 100.

## Features

- Two-player local multiplayer on the same device.
- Interactive 10 × 10 board with snakes and ladders.
- Animated dice roll and player movement.
- Turn indicator and live player positions.
- Extra turn when a player rolls a six.
- Three consecutive sixes result in a skipped turn.
- Exact roll required to land on square 100.
- Restart option to start a fresh match.
- Responsive layout for desktop and smaller screens.

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- JavaScript
- Lucide React

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/eshuthakurathi/Snake-and-Ladder.git
cd Snake-and-Ladder
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed in the terminal (Vite usually uses **http://localhost:5173**).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |

## How to Play

1. Player 1 and Player 2 take turns rolling the dice.
2. Move forward by the number shown on the dice.
3. Landing on a ladder moves the player up to its destination.
4. Landing on a snake sends the player down to its destination.
5. Rolling a six grants another turn.
6. Rolling three sixes consecutively skips that player's turn.
7. You must roll the exact number needed to reach square 100.
8. The first player to reach square 100 wins.

## Project Structure

```text
Snake-and-Ladder/
├── public/
├── src/
│   ├── App.jsx        # Game UI, state, and gameplay logic
│   ├── index.css      # Tailwind imports and custom styling
│   └── main.jsx       # React application entry point
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## Build for Production

Run:

```bash
npm run build
```

The production-ready files will be generated in the `dist/` directory.

## License

No license has been specified for this repository yet.
