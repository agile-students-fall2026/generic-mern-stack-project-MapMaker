# Project Repository
## Project Description 
MapMaker is a website where users can describe a map they want in plain English and instantly generate a clean & editable graphic. Our MVP will accomplish six things which consist of creating an interactive map, creating a robust design/template system, ensuring accuracy through AI research & country matching, allowing for editing & overrides, creating accounts & community maps, and finally exporting/sharing maps as pngs.

## Live Site

http://107.170.70.53/

## Core Team Members
[Georgi](https://github.com/gp2479)

[Bhavya](https://github.com/bhavya20051)

[Sean](https://github.com/seankimh)

[Vincent](https://github.com/vincentcamp)


## History

[Initial_Project_Proposal](https://github.com/gp2479/project-proposal)


## Other Important Documents
[UX_Design](https://github.com/agile-students-fall2026/generic-mern-stack-project-MapMaker/blob/master/UX-DESIGN.md) 

Link to conceptual wireframes and sitemap visuals of app

[Contributing](https://github.com/agile-students-fall2026/generic-mern-stack-project-MapMaker/blob/master/CONTRIBUTING.md)

Directions for how to contribute to this project



## Setup and Testing

The back end needs a `back-end/.env` file with `JWT_SECRET` and `MONGODB_URI` before `npm start` works. If you were given a `.env` file, save it as `back-end/.env` and skip the `node -e` line below.

Use Node.js 20.19+ or 22.12+ (or newer). Run these commands in two terminals:

**Backend (Express):**

```sh
cd back-end
npm install
node -e "require('fs').writeFileSync('.env', 'JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex') + '\\n', { flag: 'wx', mode: 0o600 })"
npm start
```

**Frontend (React):**

```sh
cd front-end
npm install
npm run dev
```

Open the address shown by Vite (normally `http://localhost:5173`). Vite forwards `/api` requests to Express on port 3001. You can also run `npm run build` in `front-end` and open `http://localhost:3001` to view the production build served by Express.

Registration and login use Express routes `/api/register` and `/api/login`. They issue a signed JWT in an HTTP-only cookie that expires after one hour. All other application API routes require a valid session, and users can only access their own maps and maps shared with their email. Signing out or resetting a password invalidates all existing tokens for that account.

The secret-generation command creates a private `back-end/.env` file. Run it only once (it refuses to overwrite an existing file). For an existing `.env`, add a random `JWT_SECRET` instead. Never commit the secret. Set `NODE_ENV=production` when deploying over HTTPS so session cookies are Secure.

The app needs a MongoDB Atlas database. Add a `MONGODB_URI=` line with the database address to `back-end/.env` (`back-end/.env.example` lists the variable names). Team members get the address from the team's messenger channel. Never commit it. In Atlas, Network Access must allow your IP address. When the back end connects, it prints `MongoDB connected.`

AI country answers use the Claude API. To turn them on, add an `ANTHROPIC_API_KEY=` line with a key to `back-end/.env` and run `npm install` in `back-end`. If without a key, the app still runs, but the search page says that AI answers are turned off. Or you can use `npm test` which uses a fake AI and doesn't need a key.

Users and maps are stored in MongoDB through mongoose and are still there after a restart. The backend refuses to start without `MONGODB_URI` so users cannot accidentally create accounts in temporary storage. Automated tests still run without MongoDB. The chat in the map editor sends your message to Claude, which adds or removes highlighted countries.

Sharing saves collaborator email addresses on the map in MongoDB. A user whose email was added sees the map on the Shared Maps page and can open it.

Search shows six built-in template maps, with country boundaries from Natural Earth. The templates are examples, not AI-generated or historical research results. The search page also sends the question to `POST /api/countries`, which asks Claude which countries on the map answer it and shows them as an extra map. These answers come from the AI's own knowledge, without sources, and can be wrong. Each question and answer is saved in MongoDB.

**Run backend tests and coverage:**

```sh
cd back-end
npm test
npm run coverage
```

Mocha, Chai and c8 are used for testing. Never commit passwords, `.env` files or API keys.

## Deployment

The app runs in a Docker container on a DigitalOcean Droplet. nginx sends traffic to the container on port 3001, where Express serves the API and the built front end. The droplet has its own `back-end/.env` with the variables from `.env.example`.

Merges to `master` deploy automatically. After the CI workflow passes, the Deploy workflow connects to the droplet and rebuilds the container. To do it by hand, run this on the droplet:

```sh
cd ~/generic-mern-stack-project-MapMaker && git pull
docker compose up -d --build
```