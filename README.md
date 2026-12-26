# Capstone Airbnb

An Airbnb-style booking API that follows the CyberSoft [reference Swagger](https://airbnbnew.cybersoft.edu.vn/swagger). It covers all 36 required endpoints and adds 3 more: available room search, booked dates of a room, and bookings by room.

**Tech stack:** Node.js, Express 5, Prisma 7, PostgreSQL 17, JWT, Cloudinary. The front end uses React 19 and Vite.

## Highlights

- **No double bookings.** PostgreSQL rejects overlapping bookings of the same room, even when many guests book at the same time.
- **Prices are locked in.** A booking keeps the price it was made at, even if the host changes the price later.
- **Only past guests can review**, once per room.
- **Role and ownership checks** for admins, hosts, guests and review authors.
- **Accent-insensitive search** with pagination: "da lat" finds "Đà Lạt".

## Run locally

You need [Node.js](https://nodejs.org) 24 (22.12 or later also works) and [Docker Desktop](https://www.docker.com/products/docker-desktop/) running. The commands below are for PowerShell.

**1. Get the code and install packages**

```powershell
git clone https://github.com/dat532006/capstone-airbnb.git
cd capstone-airbnb
npm ci
```

**2. Create `.env`**

```powershell
Copy-Item .env.example .env
```

Open `.env` and set `ADMIN_PASSWORD` (at least 6 characters). The other values work as they are. If port 5433 is already in use, change both `DB_PORT` and `DATABASE_URL`.

**3. Create the database and sample data**

```powershell
npm run db:up
npm run db:generate
npm run db:deploy
npm run db:seed
```

**4. Start the server**

```powershell
npm run dev
```

Open <http://localhost:3000/swagger> to browse and try the API.

**5. Start the front end**

Open a second PowerShell window in the project folder:

```powershell
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. If the server does not run on port 3000, copy `frontend/.env.example` to `frontend/.env` and change the address.

Guests can search, book, manage trips and write reviews. Hosts can post rooms and see their bookings. Admins can manage users, locations, rooms and bookings.

### Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `ADMIN_EMAIL` in `.env` | `ADMIN_PASSWORD` in `.env` |
| User | `an@example.com`, `binh@example.com`, `chi@example.com` | `MatKhauMau123` |

The seed never changes the password of an existing admin.

### Authentication

Call `POST /api/auth/signin` and send `content.token` in the `token` header, without a `Bearer` prefix. In Swagger UI, paste the token into **Authorize**.

## Tests

Tests use a separate database, so your local data is safe. Set it up once:

```powershell
Copy-Item .env.test.example .env.test
npm run test:migrate
```

If you changed the database port in step 2, change it in `.env.test` too. Then run:

```powershell
npm test
npm run lint
```

The front end has its own checks:

```powershell
cd frontend
npm test
npm run lint
```

### Postman

1. Import [`postman/capstone-airbnb.postman_collection.json`](postman/capstone-airbnb.postman_collection.json).
2. Fill in `adminEmail` and `adminPassword` in the **Variables** tab.
3. Run the whole collection from top to bottom. It saves the tokens for you and deletes its test data at the end.

If an upload request cannot find its file, select `postman/sample-image.png` again.

You can also run it from the command line while the server is running. Replace `ADMIN_PASSWORD` with the password in your `.env`:

```powershell
npx newman run postman/capstone-airbnb.postman_collection.json --working-dir postman --env-var "adminPassword=ADMIN_PASSWORD"
```

## Environment variables

| Variable | Description |
|---|---|
| `PORT` | Server port, 3000 by default |
| `DB_PORT` | PostgreSQL port in Docker, for local use only |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Key used to sign tokens, at least 32 characters. Change it before deploying |
| `JWT_EXPIRES_IN` | Token lifetime. A unit is required, for example `1d` |
| `IMAGE_STORAGE` | `local` keeps images on disk, `cloudinary` keeps them on Cloudinary |
| `UPLOAD_DIR` | Image folder when using `local` |
| `CLOUDINARY_URL`, `CLOUDINARY_FOLDER` | Account and folder when using `cloudinary` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seed |

The front end has one variable, `VITE_API_ORIGIN`: the API address without `/api` at the end.

## Deployment

### API on Render

The setup is in [`render.yaml`](render.yaml). Migrations and sample data run on every build.

1. Create a PostgreSQL 17 project on [Neon](https://neon.com) and copy the **direct** connection string (without `-pooler`).
2. On [Render](https://render.com), choose **New > Blueprint** and select this repository.
3. Enter `DATABASE_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Render generates `JWT_SECRET`.
4. When the build finishes, open `https://<service-name>.onrender.com/swagger`.

Render's free plan deletes files on disk at every restart, so uploaded images are lost. To keep them, create a [Cloudinary](https://cloudinary.com) account, add `CLOUDINARY_URL` in the service's **Environment** tab and set `IMAGE_STORAGE` to `cloudinary`. Change `IMAGE_STORAGE` in `render.yaml` as well, or the next sync will set it back to `local`.

### Front end on Vercel

Do this once the API has an address on Render.

1. On [Vercel](https://vercel.com), choose **Add New > Project** and select this repository.
2. Set **Root Directory** to `frontend`.
3. Add `VITE_API_ORIGIN` with the Render address, for example `https://<service-name>.onrender.com`.
4. Click **Deploy**. The variable is read at build time, so redeploy if you change it later.

## Project structure

```
prisma/            schema, migrations and sample data
src/
  app.js           middleware and routers
  server.js        starts the server
  common/          shared code: env, Prisma, validators, image storage...
  middlewares/     authentication, validation, uploads, error handling
  modules/         one folder per API group: router, schema, controller, service
  swagger/         OpenAPI document
tests/             automated tests
postman/           Postman collection
frontend/          React front end
docs/              design documents
```

A request goes through the router, middleware, controller, service and then Prisma.

## Design documents

These documents are written in Vietnamese.

- [Requirements and business rules](docs/01-requirements.md)
- [API contract](docs/02-api-contract.md)
- [Database design](docs/03-database.md)
- [Task plan](docs/04-task-plan.md)
- [Front end design](docs/05-frontend.md)
