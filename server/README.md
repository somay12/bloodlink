# BloodLink server

## Setup

Use Node.js 20.19 or newer. Install dependencies, copy `.env.example` to `.env`,
and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` before starting the API:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

In production, `JWT_SECRET` must be at least 32 characters and must not be a
placeholder value.

## Tests

Run the Jest suite with:

```powershell
npm test
```

By default, the suite starts `mongodb-memory-server`, which may download a
MongoDB binary on the first run. If Windows policy blocks that binary, provide
a local MongoDB or disposable Atlas test-cluster URI instead:

```powershell
$env:MONGO_TEST_URI = 'mongodb://127.0.0.1:27017/bloodlink_test'
npm test
```

The tests always connect to the `bloodlink_test` database, regardless of the
database path in `MONGO_TEST_URI`, and clear its collections between tests.
Use a dedicated test database only; never point `MONGO_TEST_URI` at production
or data that must be retained. For Atlas, configure the environment variable
with a test-cluster connection string and grant its database user access to
`bloodlink_test`.
