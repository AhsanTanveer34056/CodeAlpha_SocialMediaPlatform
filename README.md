# SocialHub — Mini Social Media Platform

A full-stack social media web app built with **Express.js**, **SQLite (sql.js)**, and **Vanilla JavaScript**.

---

## Features

- **User Authentication** — Register and login with JWT-based sessions, passwords hashed with bcrypt
- **Posts** — Create text posts or posts with photos (jpg, png, gif, webp — up to 10MB)
- **Feed** — Personalized feed showing posts from people you follow
- **Explore** — Browse all posts from every user
- **Likes** — Like and unlike posts with live count updates
- **Comments** — Add and delete comments on any post
- **Follow System** — Follow/unfollow users, view followers and following lists
- **User Profiles** — Profile page with bio, post history, follower/following counts
- **Profile Photo** — Upload a profile photo directly from your device
- **Seed Data** — 5 demo users with posts, comments, likes and follows pre-loaded

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | SQLite via sql.js (pure WebAssembly — no native compilation needed) |
| Auth | JSON Web Tokens (JWT), bcryptjs |
| File Uploads | Multer |
| Frontend | HTML, CSS, Vanilla JavaScript |

---

## Project Structure

```
social-media-platform/
├── db/
│   └── database.js        # sql.js database init & query wrapper
├── middleware/
│   └── auth.js            # JWT authentication middleware
├── public/
│   ├── css/style.css      # All styles
│   ├── js/
│   │   ├── api.js         # Frontend API client
│   │   └── app.js         # UI logic (feed, profiles, posts, comments)
│   ├── uploads/           # Uploaded images (gitignored)
│   └── index.html         # Single-page app shell
├── routes/
│   ├── auth.js            # POST /api/auth/register, /login
│   ├── posts.js           # CRUD posts, likes, comments
│   └── users.js           # Profiles, follow system, avatar upload
├── seed.js                # Demo data script
├── server.js              # Express app entry point
└── package.json
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/AhsanTanveer34056/CodeAlpha_SocialMediaPlatform.git
cd CodeAlpha_SocialMediaPlatform

# Install dependencies
npm install

# (Optional) Load demo data
node seed.js

# Start the server
npm start
```

Open **http://localhost:3000** in your browser.

---

## Demo Accounts

After running `node seed.js`, you can log in with any of these accounts (password: `pass123`):

| Username | Bio |
|---|---|
| `alex_dev` | Full-stack developer |
| `sarah_photo` | Photographer & traveller |
| `mike_codes` | Open source enthusiast |
| `luna_art` | Digital artist |
| `jay_fitness` | Personal trainer |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login and receive JWT |

### Posts
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/posts/feed` | Get personalized feed |
| GET | `/api/posts/explore` | Get all posts |
| POST | `/api/posts` | Create post (text + optional image) |
| DELETE | `/api/posts/:id` | Delete own post |
| POST | `/api/posts/:id/like` | Like a post |
| DELETE | `/api/posts/:id/like` | Unlike a post |
| GET | `/api/posts/:id/comments` | Get comments |
| POST | `/api/posts/:id/comments` | Add a comment |
| DELETE | `/api/posts/:postId/comments/:commentId` | Delete own comment |

### Users
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/me` | Get current user |
| PUT | `/api/users/me` | Update bio |
| POST | `/api/users/me/avatar` | Upload profile photo |
| GET | `/api/users/:username` | Get user profile |
| GET | `/api/users/:username/posts` | Get user's posts |
| POST | `/api/users/:username/follow` | Follow a user |
| DELETE | `/api/users/:username/follow` | Unfollow a user |
| GET | `/api/users/:username/followers` | List followers |
| GET | `/api/users/:username/following` | List following |

---

## Screenshots

### Auth Modal (Login/Register)
![Auth Modal](public/screenshots/auth.png)

### Main Feed (Logged In)
![Main Feed](public/screenshots/feed.png)

### Explore Feed
![Explore Feed](public/screenshots/explore.png)

### User Profile Page
![User Profile](public/screenshots/profile.png)

---

## License

This project was built as part of the **CodeAlpha** internship program.
