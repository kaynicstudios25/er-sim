# ER Simulator Backend

Express.js backend with PostgreSQL database.

## Setup

### Prerequisites
- Node.js (v14+)
- PostgreSQL (installed locally)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your PostgreSQL credentials

4. Create the database:
```bash
createdb er_sim_db
```

5. Run the schema SQL file to create tables:
```bash
psql -U postgres -d er_sim_db -f src/models/example.sql
```

### Running the Server

**Development mode (with file watcher):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will run on `http://localhost:5000`

### Test Database Connection

Visit: `http://localhost:5000/api/db-test`

## Project Structure

```
backend/
├── server.js              # Express app setup
├── db.js                  # PostgreSQL connection pool
├── .env                   # Environment variables (local)
├── .env.example           # Environment variables template
├── package.json
└── src/
    ├── routes/            # API route handlers
    ├── controllers/       # Business logic
    └── models/            # Database schema & queries
```

## Environment Variables

- `DB_HOST` - PostgreSQL host (default: localhost)
- `DB_PORT` - PostgreSQL port (default: 5432)
- `DB_NAME` - Database name (default: er_sim_db)
- `DB_USER` - Database user (default: postgres)
- `DB_PASSWORD` - Database password
- `PORT` - Express server port (default: 5000)
- `NODE_ENV` - Environment (development/production)

## API Endpoints

- `GET /health` - Server health check
- `GET /api/db-test` - Test database connection

## Notes

- The `pg` package handles connection pooling automatically
- CORS is enabled for development
- Use environment variables for sensitive data (never commit `.env`)
