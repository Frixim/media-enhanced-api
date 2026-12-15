# Media-Enhanced API

Express and MongoDB API with JWT authentication, notes with ownership, a profile avatar, and posts with up to 5 images. Structured as MVC.

## Upload rules

| Rule | Value |
|---|---|
| Avatar | 1 image, form-data field `avatar` |
| Post images | up to 5, form-data field `images` |
| Max size | 3MB per image (413 if larger) |
| Types | JPEG, PNG, WebP (400 otherwise) |

## Structure

```
config/        env check, database, multer upload rules
controllers/   auth, notes, users (avatar), posts
middleware/    auth (JWT), logger, 404, error handler
models/        User, Note, Post
routes/        auth, notes, users, posts
services/      storage (Cloudinary or local disk)
postman/       collection and environment to import
```

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`. Generate a JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then `npm start`. You should see the env check, "Connected to MongoDB Atlas", and the server message.

## Image storage

- **Cloudinary (recommended for Render):** create a free account at cloudinary.com, copy the cloud name, API key and API secret into the three `CLOUDINARY_*` variables. Images then survive redeploys.
- **Local disk (default):** if the three variables are blank, images go to `uploads/`. Render's free disk is wiped on every deploy, so use this for local testing only.

## Endpoints

| Method | Route | Auth | Notes |
|---|---|---|---|
| POST | /api/auth/signup | no | name, email, password |
| POST | /api/auth/login | no | returns `token` |
| GET/POST | /api/notes | yes | your notes |
| GET/PUT/DELETE | /api/notes/:id | yes | 403 if not yours |
| GET | /api/users/me | yes | profile with avatar URL |
| PUT | /api/users/me/avatar | yes | form-data `avatar` |
| GET/POST | /api/posts | yes | POST is form-data: `title`, `content`, `images` x5 |
| GET | /api/posts/:id | yes | |
| DELETE | /api/posts/:id | yes | owner only, deletes its images |

Send the token as `Authorization: Bearer <token>`.

## Testing with Postman

1. Import both files from `postman/` and select the environment.
2. Run folder A in order. It covers signup, login (saves `{{token}}`), notes with Bearer auth, no token gives 401, wrong user gives 403.
3. Run folder B. In each request that has a file row, click **Select Files** in the Body tab:
   - request 2: one image under 3MB
   - request 3: an image over 3MB, expect 413
   - request 4: up to 5 images
   - request 5: 6 images, expect 400
4. After deploying, change `baseUrl` in the environment to your Render URL and run everything again.

## Deploy to Render

1. Push to GitHub (never commit `.env`).
2. New Web Service, build command `npm install`, start command `npm start`.
3. Environment variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, and the three `CLOUDINARY_*` values. Render sets `PORT` itself.
4. Check Logs for "Connected to MongoDB Atlas", then test with Postman.
