# Sports Royale: Chaos Cup

Survive the chaos. Master every sport. Outlast every rival.

A polished, single-player browser sports battle royale built for hackathon demos. You face 8 AI competitors through high-speed mini-games, chaos modifiers, eliminations, perks, and a final clutch finish.

## Hackathon Pitch

**Sports Royale: Chaos Cup** blends arcade sports with elimination tournament tension. Every round introduces a new sport and a modifier that reshapes physics and controls. You are never playing disconnected mini-games. Instead, you battle through one persistent, escalating tournament with live standings, eliminations, comeback boosts, and a dramatic endgame.

## Gameplay Overview

- Start with 9 competitors (you + 8 AI)
- Play through short rounds across:
  - Basketball Shootout
  - Soccer Penalty Clash
  - Tennis Return Rush
  - Dodgeball Dash
- Each round applies one chaos modifier (low gravity, turbo mode, reverse controls, etc.)
- Lowest performers are eliminated by configured schedule
- Top performers gain perks, lower performers gain subtle comeback boosts
- Clutch Mode activates at 3 players remaining
- Final round determines the Chaos Cup champion

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn-style UI components (custom local components)
- HTML5 Canvas game rendering
- Framer Motion transitions
- Zustand state management

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Run development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

4. Production build check:

```bash
npm run build
```

## Controls

- `A / D` or `Arrow Left / Arrow Right`: Move
- `Space`:
  - Hold + release for charge sports (Basketball, Soccer)
  - Tap for timing sports (Tennis)
  - Dash/catch in Dodgeball

## Architecture Overview

- `app/`: Next.js app shell and global layout
- `components/game/`: scene flow, HUD, leaderboard, overlays
- `components/ui/`: reusable UI primitives
- `engine/`: game loop, AI, modifiers, physics, scoring, replay
- `games/`: sport-specific gameplay modules
- `store/`: Zustand tournament state
- `types/`: strong typing for game, round, and players
- `lib/`: constants, config, helpers, audio hooks

## Folder Structure

```text
app/
components/
  game/
  ui/
engine/
games/
lib/
store/
types/
public/
```

## Future Improvements

- Seeded tournament bracket visualization
- Local multiplayer mode
- Unlockable arenas and themed broadcasts
- Commentator-style dynamic event lines
- Player avatar customization
- Daily challenge mode with seeded modifiers
