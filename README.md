# GameShelf

GameShelf is a free, community-centered board game library. Members discover board games, read community comments, request loans, and return games after playing them. Library staff manage requests, checkouts, returns, and game condition, while administrators manage the catalog, users, categories, and community content.

Live site: https://game-shelf-3tob.onrender.com

> GameShelf helps a community discover, borrow, and share board games for free from a community library.

## Project Purpose

Board games can be expensive, and people may not know whether they will enjoy a game before buying it. GameShelf gives community members a way to try different board games without purchasing them. The application also encourages people to share recommendations and discover games through community comments.

The system is designed as a shared physical library. Members pick up and return games at a designated library location. Payments, shipping, and loans between individual users are outside the project scope.

## Test Accounts

- Admin: `admin@example.com`
- Staff: `staff@example.com`
- Member: `member@example.com`
- Password: `Testing123`

Use these test credentials only in development, never in production.

## Current Status

Pending items are required by the course and still need to be built. Items marked ⏳ are deferred to later development and no course requirement depends on them. Both labels are used the same way throughout the document.

| Feature | Who can use it | Status |
|---|---|---|
| Browse the catalog, sort games, view game details | Everyone | Built |
| Register, sign in, sign out | Everyone | Built |
| Role-based dashboards | Member, Staff, Admin | Built |
| Role-based protection on dashboard routes | — | Built |
| Post a comment on a game | Members | Built |
| Add, edit, and deactivate games and categories | Staff, Admin | Built |
| View every comment and delete one | Staff, Admin | Built |
| View users and change their roles | Admin | Built |
| Request to borrow a game | Members | Built |
| View their own requests | Members | Built |
| View the pending request queue | Staff, Admin | Built |
| Live dashboard statistics | Member, Admin | Built |
| Edit or delete their own comments | Members | Pending |
| View a request's full status history | Members | Pending |
| Approve or deny a request | Staff, Admin | Pending |
| Record checkout and return | Staff, Admin | Pending |
| Cancel a pending request | Members | ⏳ Deferred |
| Assign a copy and track its availability | Staff, Admin | ⏳ Deferred |
| Record condition inspection | Staff, Admin | ⏳ Deferred |
| Report damage or missing pieces | Staff, Admin | ⏳ Deferred |
| Flag or hide comments, reply to comments | Staff, Admin | ⏳ Deferred |
| Live dashboard statistics | Staff | ⏳ Deferred |

## Technology Stack

- Node.js and Express
- ESM modules throughout (`import` / `export`, no CommonJS)
- EJS for server-side rendered views
- PostgreSQL, queried with `pg` and parameterized statements
- `express-session` with `connect-pg-simple` for database-backed sessions
- `bcrypt` for password hashing
- `express-validator` for server-side form validation
- Deployed on Render with a connected PostgreSQL database

## Database Schema

### Tables

Built:

- `roles` — available permission levels: `member`, `staff`, `admin`
- `users` — account information, with a foreign key to `roles`
- `categories` — game categories such as Strategy, Family, Party, or Mystery
- `board_games` — catalog information for each board game, with a foreign key to `categories`
- `game_copies` — individual physical copies and their conditions
- `comments` — member-written comments on a game
- `session` — session storage, created automatically by `connect-pg-simple`
- `requests` — one row per borrowing, from request through return
- `requests_status_history` — every status change made to a loan

Deferred:
- ⏳ `damage_reports` — missing pieces, damage, and repair information

### Relationships

- A role has many users; a user has one role.
- A category has many board games; a board game belongs to one category.
- A board game has many physical copies.
- A user can write many comments, and a board game can have many comments.
- Deleting a user or a board game cascades to its comments.
- Planned: a user can create many loans, a physical copy can be used in many loans over time, and a loan has many status history records.

### Seed Data

`src/models/sql/seed.sql` runs on startup and is safe to re-run. It creates 7 categories, 11 board games, 33 physical copies, and the three roles.

Test user accounts are not created by the seed file. They were registered through the sign-up form on the deployed site and their roles were assigned afterwards, so they live in the shared course database rather than in version control.

## User Roles

Items marked `(pending)` are required and not yet built. Items marked ⏳ are deferred to later development and are not required by the course.

### Member

- Create an account and sign in
- Browse and sort the game catalog
- View game details and published comments
- Write comments about a game
- Request an available game
- View their own requests and the status of each one
- Edit or delete their own comments (pending)
- ⏳ Cancel a pending request
- View the full status history of a request (pending)

### Library Staff

- Add, edit, and deactivate games and categories
- View the physical copies of a game
- View every comment
- View pending loan requests
- Approve or deny requests (pending)
- Record when a game is checked out (pending)
- Record when a game is returned (pending)
- ⏳ Inspect the condition of returned games
- ⏳ Report missing pieces or damage
- ⏳ Mark copies as available, damaged, or in repair
- ⏳ Flag or hide an inappropriate comment
- ⏳ Reply to a comment

### Admin/Owner

- Everything library staff can do
- View all users and assign or change their roles
- Delete any comment
- View operational statistics on the admin dashboard
- ⏳ Add and edit physical game copies

## Main Workflows

### Loan Workflow

```text
Requested → Approved → Checked Out → Returned → Inspected ⏳
```

Additional statuses include Denied, plus Cancelled, Overdue, and Needs Repair ⏳. Every change is recorded in `request_status_history`, so a member can see where a request stands and how it got there.

### Comment Moderation

```text
Posted → Visible → Flagged ⏳ → Hidden ⏳ or Deleted
```

Comments are visible as soon as they are posted. Staff and admins can delete any comment, which already covers the moderation requirement. Flagging and hiding are deferred and would use the existing `active` column on `comments`.

### Typical Member Journey

1. A member browses the catalog.
2. The member opens a game's detail page.
3. The member signs in or creates an account.
4. The member writes a comment about the game.
5. The member requests a free loan.
6. Library staff review and approve the request. (pending)
7. Staff record the checkout when the member picks up the game. (pending)
8. The member returns the game. (pending)
9. Staff inspect the copy and update its condition. ⏳
10. The game becomes available again, if no repair is needed. ⏳

## Navigation

Public pages:

- [Home](https://game-shelf-3tob.onrender.com/)
- [Catalog](https://game-shelf-3tob.onrender.com/games)
- [Game details](https://game-shelf-3tob.onrender.com/games/CATAN)
- [Login](https://game-shelf-3tob.onrender.com/login)
- [Registration](https://game-shelf-3tob.onrender.com/registration)
- [404 error page](https://game-shelf-3tob.onrender.com/page-that-does-not-exist)

Requires signing in, any role:

- [Dashboard](https://game-shelf-3tob.onrender.com/dashboard) — renders the member, staff, or admin view based on role
- [Request a game](https://game-shelf-3tob.onrender.com/requests/new/CATAN) — confirmation page before the request is sent
- [My requests](https://game-shelf-3tob.onrender.com/dashboard/my-requests)

Staff and admin only:

- [Manage categories](https://game-shelf-3tob.onrender.com/dashboard/categories)
- [Add category](https://game-shelf-3tob.onrender.com/dashboard/categories/add-category)
- [Edit category](https://game-shelf-3tob.onrender.com/dashboard/categories/1/edit)
- [Manage games](https://game-shelf-3tob.onrender.com/dashboard/games)
- [Add game](https://game-shelf-3tob.onrender.com/dashboard/games/add-game)
- [Edit game](https://game-shelf-3tob.onrender.com/dashboard/games/CATAN/edit)
- [Game copies](https://game-shelf-3tob.onrender.com/dashboard/games/CATAN/copies)
- [All comments](https://game-shelf-3tob.onrender.com/dashboard/all-comments)
- [All users](https://game-shelf-3tob.onrender.com/dashboard/users)
- [Pending requests](https://game-shelf-3tob.onrender.com/dashboard/all-requests)

Signing in as a member and opening any staff or admin link above renders the 403 page. Changing a user's role is restricted further, to admins only.

## Course Requirements

| Requirement | GameShelf Implementation | Status |
|---|---|---|
| Related database tables | Roles, users, categories, board games, copies, comments, requests, status history | Built |
| Normalized schema with foreign keys | Foreign keys on every relationship, with cascade, restrict, or set-null rules chosen per relationship | Built |
| Multiple user roles | Member, Library Staff, Admin/Owner | Built |
| Authentication | Registration, login, sessions, bcrypt password hashing | Built |
| Server-side rendering | EJS views with layouts and partials | Built |
| Dynamic routing | Routes such as `/games/:boardGameId` | Built |
| MVC architecture | Separate models, views, and controllers | Built |
| Global error handler | Centralized handler with 403, 404, and 500 pages | Built |
| Dynamic content management | Staff and admin manage games and categories | Built |
| User-generated content | Game comments stored in the database | Built |
| Admin dashboard | User list, role changes, comment moderation | Built |
| Deployment | Render with a connected PostgreSQL database | Built |
| Authorization | Role-based guards on every dashboard route, with a 403 page | Built |
| Security | Parameterized queries, hashed passwords, database-backed sessions | Built |
| Multi-stage workflow | Request status workflow with history tracking | Partial |
| User-generated content management | Members can post comments, but not yet edit or delete their own | Partial |
| Validation | Server-side validation on the registration and login forms only | Partial |

## Project Structure

```text
game-shelf/
├── public/
│   ├── css/
│   │   ├── base/
│   │   ├── components/
│   │   ├── layout/
│   │   ├── tokens/
│   │   └── utilities/
│   └── images/
│       └── games/
├── src/
│   ├── controllers/
│   │   ├── catalog/
│   │   ├── categories/
│   │   ├── forms/
│   │   ├── games/
│   │   ├── routes/
│   │   └── users/
│   ├── middleware/
│   ├── models/
│   │   ├── catalog/
│   │   ├── forms/
│   │   ├── sql/
│   │   └── users/
│   ├── utils/
│   └── views/
│       ├── dashboard/
│       ├── damage-reports/
│       ├── errors/
│       ├── forms/
│       ├── partials/
│       └── requests/
├── server.js
├── nodemon.json
├── package.json
├── pnpm-lock.yaml
└── README.md
```

## Known Limitations

Pending...

## Not Included

- Payments or online checkout
- Shipping or delivery
- Private messaging or real-time chat
- Loans between individual users
- Hourly reservations
- Mobile application
- Social media integrations
- Complex image-upload management
- Automatic late fees or fines

## Future Ideas

- Community recommendations and favorites
- Popular-games lists
- More advanced search and filtering
- Events or game nights
- Expanded activity statistics
- Fictional mystery case files as a new catalog category

## Deployment Journal

#### Week 8

Set up the Express development environment by installing Node.js and Nodemon, creating server.js, configuring the server port and environment variables, and adding a route handler for the home page.

#### Week 9

Added EJS views and connected them to Express routes. Implemented query-parameter sorting for the game catalog and centralized error handling.

#### Week 10

Connected the game catalog to PostgreSQL by creating seed.sql with the categories, board_games, and game_copies tables and replacing the in-memory game data with SQL queries. Built admin pages to list, add, edit, and activate or deactivate categories and games, and hid deactivated items from the public catalog. Added token-based CSS layouts for the admin, staff, and member dashboards, the login and registration forms, and data tables, and added routes to test the views.

#### Week 11

Implemented registration and login with role-based dashboards. After signing in, members see the member dashboard, while admins see the admin dashboard. Admins can also view the user list.

### Week 12

Added a staff role to the database and a staff dashboard, with role-based dashboard rendering and navigation. The admin user list can update users' roles. Added database-backed game comments: signed-in users can post comments, and the admin comments page shows the total and supports deletion. Aligned category and game management links, form actions, and redirects with the `/dashboard/...` routes. Created a request-to-borrow page template; loan submission and processing, along with role-based authorization for protected routes, still need to be completed.

### Week 13

Added role-based authorization with `requireStaffOrAdmin` and `requireAdmin` middleware on every route under `/dashboard`, and connected a 403 page to the global error handler. Created the `requests` and `request_status_history` tables, with a check constraint on status, a nullable `copy_id` that staff assign on approval, a generated `due_date` based on the checkout date, and delete rules on the foreign keys that were missing them. Built the first stage of the loan workflow: a confirmation page before submitting, request creation that records its first status history entry, a member request list at `/dashboard/my-requests`, and a staff queue at `/dashboard/all-requests`. Connected the member and admin dashboard statistics to live queries, and reduced the catalog images from 22 MB to 5.8 MB. Staff approval and denial, the request detail page, and the checkout and return stages still need to be completed.
