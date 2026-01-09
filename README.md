## Simple Blog Website

A minimal full‑stack blog demo with:

- **Backend**: Node.js + Express serving a small JSON‑style API for posts.
- **Frontend**: Attractive, responsive layout built with **React 18** (via CDN), HTML and CSS.

### 1. Requirements

- **Node.js** (v18+ recommended)

### 2. Install dependencies

Open a terminal in this folder:

```bash
npm install
```

### 3. Run the app

Start the server:

```bash
npm start
```

Then open your browser and go to:

- `http://localhost:3000`

### 4. Features

- **Home / Hero section**: Modern glassmorphism hero with call‑to‑action buttons.
- **Posts grid**: Cards fetched from `GET /api/posts`, with cover image, title, excerpt, tags, and metadata.
- **Quick demo post**: The “Quick demo post” button sends a `POST /api/posts` request and refreshes the grid.
- **Post modal**: Clicking a card fetches `GET /api/posts/:id` and shows the full content in a modal.

### 5. Customizing

- Edit `server.js` to change the demo posts or connect to a real database later.
- Edit files in `public/` to tweak:
  - `index.html` – root HTML shell and React script includes.
  - `styles.css` – colors, fonts, rounded corners, and layout.
  - `app.jsx` – React components and data fetching from the backend API.


