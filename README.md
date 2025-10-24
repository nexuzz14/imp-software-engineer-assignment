# Post Management App

A full-stack **Post Management** application built with **Next.js 14 (App Router)** for the frontend and **Hono.js + PostgreSQL** for the backend. Users can register, login, create, edit, delete, and view posts with a clean and responsive UI using **DaisyUI** and **Tailwind CSS**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Frontend](#frontend)
  - [Setup & Installation](#frontend-setup--installation)
  - [Pages & Components](#frontend-pages--components)
  - [UI Screenshots](#frontend-ui-screenshots)
  - [State Management](#frontend-state-management)
  - [Axios & Interceptors](#frontend-axios--interceptors)
  - [UI/UX Features](#frontend-uiux-features)
- [Backend](#backend)
  - [Setup & Installation](#backend-setup--installation)
  - [API Endpoints](#backend-api-endpoints)
  - [Database Schema](#backend-database-schema)
  - [Security Features](#backend-security-features)
  - [Error Handling](#backend-error-handling)
- [Production Deployment](#production-deployment)
- [Author](#author)

---

## Tech Stack

**Frontend**
- Next.js 14 (App Router)
- DaisyUI + Tailwind CSS
- Zustand (state management)
- Axios (HTTP client)
- React Hot Toast (notifications)
- TypeScript

**Backend**
- Hono.js (Node.js)
- PostgreSQL
- Drizzle ORM
- JWT authentication
- bcryptjs (password hashing)
- Zod (validation)
- TypeScript

---

## Frontend

### Setup & Installation

```bash
npm install
npm run dev
```

Environment variables (`.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

App runs at [http://localhost:3000](http://localhost:3000)

---

### Pages & Components

| Page / Component        | Description |
|-------------------------|-------------|
| `/`                     | Home page: lists all posts with pagination, "Read More" button, "Create New Post" button |
| `/signup`               | Sign Up page: form with Name, Email, Password, validations, auto redirect after success |
| `/signin`               | Sign In page: form with Email, Password, auto redirect after success |
| `/posts/create`         | Create Post: protected route, form for title & content |
| `/posts/[id]`           | Post Detail: full post content, author info, created/updated date, Edit/Delete buttons for author |
| `/posts/[id]/edit`      | Edit Post: protected route, pre-filled form, save or cancel buttons |
| `Navbar.tsx`            | Navigation bar with links and auth state |
| `AuthInitializer.tsx`   | Initializes auth state from localStorage |

---

### Frontend UI Screenshots

#### Home Page
![Home](screenshots/home.png)

#### Sign Up
![Sign Up](screenshots/signup.png)

#### Sign In
![Sign In](screenshots/signin.png)

#### Create Post
![Create Post](screenshots/create_post.png)

#### Post Detail
![Post Detail](screenshots/post_detail.png)

#### Edit Post
![Edit Post](screenshots/edit_post.png)

---

### State Management

**Zustand Auth Store**

```ts
- user: User | null
- token: string | null
- isAuthenticated: boolean
- setAuth(user, token): void
- clearAuth(): void
- initAuth(): void
```

**Protected Routes**
- `/posts/create`
- `/posts/[id]/edit`

---

### Axios & Interceptors

- Automatically attach JWT token in `Authorization` header
- Handle 401 Unauthorized errors by clearing token & user from localStorage and redirecting to `/signin`

---

### UI/UX Features

- Responsive design
- Loading spinners for fetch operations
- Toast notifications
- Form validation
- DaisyUI components: Card, Button, Input, Textarea, Avatar, Loading, Pagination

---

## Backend

### Setup & Installation

```bash
npm install
```

Database setup (PostgreSQL):

```sql
CREATE DATABASE post_management;
```

Environment variables (`.env`):

```env
DATABASE_URL=postgresql://username:password@localhost:5432/post_management
JWT_SECRET=your-super-secret-jwt-key
PORT=3001
```

Run server:

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

---

### API Endpoints

| Route | Method | Description | Protected |
|-------|--------|-------------|-----------|
| `/api/auth/signup` | POST | Register new user | ❌ |
| `/api/auth/signin` | POST | Login user | ❌ |
| `/api/auth/signout` | POST | Logout | ❌ |
| `/api/posts` | GET | List posts (with pagination) | ✅ |
| `/api/posts/:id` | GET | Get single post | ✅ |
| `/api/posts` | POST | Create post | ✅ |
| `/api/posts/:id` | PUT | Update post | ✅ |
| `/api/posts/:id` | DELETE | Delete post | ✅ |

---

### Database Schema

**Users Table**
- `id` (PK, serial)
- `email` (unique, not null)
- `password` (hashed, not null)
- `name` (text, not null)
- `created_at` (timestamp)

**Posts Table**
- `id` (PK, serial)
- `title` (text, not null)
- `content` (text, not null)
- `author_id` (FK → users.id)
- `created_at` (timestamp)
- `updated_at` (timestamp)

---

### Security Features

- Passwords hashed with bcryptjs
- JWT token expiration (7 days)
- Only authors can edit/delete posts
- Input validation with Zod
- SQL injection protection (Drizzle ORM)

---

### Error Handling

- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

---

## Production Deployment

1. Set strong `JWT_SECRET`
2. Configure production PostgreSQL
3. Update `DATABASE_URL`
4. Build & start:

```bash
npm run build
npm start
```

---

## Author

**Muhammad Nabil Cahya Firdaus**

