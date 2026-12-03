# Traffic simulation Competitio website

Backend server (Node.js + Express) for the TC2008B traffic-simulation
competition: it accepts team attempts over a JSON API and serves a small
charting frontend that reads the aggregated results from a MySQL database.

## Server setup

### Requirements

- Node.js 18+ (ES modules)
- A running MySQL 8.0 server

### 1. Database

1. Import the schema (and the seeded sample data) into your MySQL server:

   ```bash
   mysql -u root -p < db_Schema.sql
   ```

   This creates the database `TC2008B_Contest` with the `Teams` and
   `Attempts` tables and the `all_attempts` / `avg_attempts` views.

2. (Optional) Create a dedicated user for the app:

   ```sql
   CREATE USER 'contest'@'localhost' IDENTIFIED BY 'CHANGE_ME';
   GRANT SELECT, INSERT ON TC2008B_Contest.* TO 'contest'@'localhost';
   ```

### 2. Environment configuration

The server reads its configuration from a `.env` file (via `dotenv`).
Start from the provided example and fill in your database credentials:

```bash
cp .env_example .env
```

```env
DB_HOST = localhost
DB_USER = contest
DB_PASSWORD = CHANGE_ME
DB_NAME = TC2008B_Contest
DB_PORT = 3306     # MySQL port (used by the connection pool)
PORT = 5000        # HTTP port the server listens on
# Optional: base URL injected into the page for browser clients
# (otherwise derived from the requested host + PORT)
# PUBLIC_URL = http://your-host:5000/
# PUBLIC_HOST = 52.1.3.19
```

The page served at `/` replaces the `__API_BASE__` placeholder with a base
URL derived from `PORT` (or `PUBLIC_URL` / `PUBLIC_HOST`), so the charting
frontend always calls the API of the server that served it. When the page
is opened from outside the server, the JS falls back to
`http://localhost:5000/`.

### 3. Install and run

```bash
npm install
npm start          # production run: node index.js
# or
npm run dev        # development run: restarts on file changes (nodemon)
```

The server prints `Server is running on http://localhost:<PORT>/`.

### 4. Verify

- Frontend: open <http://localhost:5000/> in a browser (serves
  `public/html/index.html` and its charting JS).
- API:

  ```bash
  curl http://localhost:5000/api/allAttempts
  curl http://localhost:5000/api/avgAttempts
  ```

- Python client example (requires `pip install requests`):

  ```bash
  python post_example.py
  ```

## API overview

All endpoints are mounted under `/api` (GET routes are cached for 2
minutes):

| Method | Endpoint                  | Description                                              |
|--------|---------------------------|----------------------------------------------------------|
| GET    | `/allAttempts`            | All attempts (joined with team data, via view)          |
| GET    | `/allAttempts/:year/:classroom` | Filter by team year and classroom             |
| GET    | `/avgAttempts`            | Averaged attempts (via view)                            |
| GET    | `/avgAttempts/:year/:classroom` | Filter by team year and classroom             |
| POST   | `/validate_attempt`       | Validate an attempt payload (does not persist)          |
| POST   | `/attempt`                | Upload an attempt; creates the team if it doesn't exist |

Attempt payload (see `post_example.py`):

```json
{
  "year": 2024,
  "classroom": 301,
  "name": "Equipo 1",
  "current_cars": 50,
  "total_arrived": 10
}
```

## Known issues

- Both the canonical lowercase and legacy capitalized spellings of the
  attempt endpoints are accepted (`/api/allAttempts`, `/api/AllAttempts`,
  `/api/avgAttempts`, `/api/AvgAttempts`); new clients should use the
  lowercase form.
- `db_Schema.sql` is a full dump including seed rows for `Teams` and
  `Attempts`, not a schema-only file.
