# Cloud Cost Estimator

A small web service that estimates monthly cloud spend from three inputs: virtual machine hours, storage and outbound data transfer. It gives engineers a quick cost check before they provision anything.

Every change is tested, packaged as a container image and deployed automatically. The pipeline then confirms that the exact commit is live.

**Author:** Rahimah Sulayman

## Project scope

| Item | This project |
|---|---|
| Language / framework | Node.js 22 + Express |
| Source folder | `app/` |
| Install command | `npm ci` |
| Build command | None required |
| Test command | `npm test` |
| Start command | `node server.js` |
| Listening port | `PORT` env variable, default `3000` |
| Environment variables | `PORT`, `APP_VERSION` |
| Success condition | `GET /health` → `200` `{"status":"ok"}` |
| Hosting environment | Render web service, running an image from GitHub Container Registry |

## Run it locally

Requires Node.js 22 and npm.

```bash
cd app
npm ci
npm test
node server.js
```

Then open http://localhost:3000.

## Configuration

| Variable | Purpose | Sample value |
|---|---|---|
| `PORT` | Port the service listens on | `3000` |
| `APP_VERSION` | Commit SHA reported by `/version`, set by the pipeline | `local` |

The service needs no secrets to run.

## Endpoints

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/` | Estimator page |
| `POST` | `/api/estimate` | Returns a cost breakdown and monthly total |
| `GET` | `/health` | Health check |
| `GET` | `/version` | Commit SHA of the running version |

## Pricing assumptions

Estimates use fixed illustrative rates, not live provider prices.

| Resource | Rate (USD) |
|---|---|
| Compute | 0.05 per VM hour |
| Storage | 0.02 per GB per month |
| Outbound transfer | 0.08 per GB |

Example: 730 VM hours, 100 GB of storage and 50 GB of transfer come to **$42.50 per month**.
