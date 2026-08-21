# Ask Rosie Picture Museum

An educational companion experience for [Ask Rosie](https://askrosie.crystalbridges.org/en) at Crystal Bridges Museum of American Art.

Students, teachers, and families explore official collection pictures, look closer at artworks, walk a 3D gallery, and chat with Rosie — a chatbot whose answers are grounded in museum records.

Ignite Technology × Crystal Bridges collaboration demo.

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router) + React 19
- [Tailwind CSS 4](https://tailwindcss.com/)
- [React Three Fiber](https://r3f.docs.pmnd.rs/) + [drei](https://github.com/pmndrs/drei) + [three.js](https://threejs.org/) for the 3D gallery
- [Zustand](https://zustand.docs.pmnd.rs/) for state (role, goal, and accessibility preferences)
- [Playwright](https://playwright.dev/) for end-to-end tests

## Running locally

### Prerequisites

- [Node.js](https://nodejs.org/) **18.18 or newer** (Node 20+ recommended)
- npm (bundled with Node)

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/HavishNSK/AskRosie3DVirtualTour.git
cd AskRosie3DVirtualTour

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser. The dev server uses Turbopack and hot-reloads on save.

### Available scripts

| Command            | Description                                            |
| ------------------ | ------------------------------------------------------ |
| `npm run dev`      | Start the local dev server at `http://localhost:3000`  |
| `npm run build`    | Create an optimized production build                   |
| `npm run start`    | Serve the production build (run `npm run build` first) |
| `npm run lint`     | Run ESLint                                             |
| `npm run test:e2e` | Run the Playwright end-to-end tests                    |

## Project structure

```
src/
├── app/            # Next.js routes (home, /look, /artwork/[id], /gallery, /journey, /settings)
├── components/
│   ├── chrome/     # Site header, footer, and global experience effects
│   ├── gallery/    # 3D walkable gallery (React Three Fiber)
│   ├── artwork/    # Artwork detail experience
│   ├── rosie/      # Ask Rosie chatbot UI
│   ├── settings/   # Settings section (role/goal, accessibility, language)
│   └── wall/       # Picture wall / atlas
├── data/           # Artwork data, routes, and types
├── lib/            # Rosie answer engine and helpers
└── store/          # Zustand experience store
```

## Deployment

The app is a standard Next.js project and deploys to [Vercel](https://vercel.com/) with zero configuration. Push to the connected repository, or run `vercel deploy` from the project root.
