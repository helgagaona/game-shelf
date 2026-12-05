# GameShelf

GameShelf is a free, community-centered board game library. Members discover board games, read community comments, request loans, and return games after playing them. Library staff manage requests, checkouts, returns, and game condition, while administrators manage the catalog, users, categories, and community content.

Live site: https://game-shelf-3tob.onrender.com

> GameShelf helps a community discover, borrow, and share board games for free.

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

| Feature | Who can use it | Status |
|---|---|---|
| Browse the catalog, sort games, view game details | Everyone | Built |
| Register, sign in, sign out | Everyone | Built |
| Role-based dashboards | Member, Staff, Admin | Built |
| Post a comment on a game | Members | Built |
| Edit or delete their own comments | Members | Planned |
| Add, edit, and deactivate games and categories | Staff, Admin | Built |
| View every comment and delete one | Admin | Built |
| Flag or hide comments, reply to comments | Staff, Admin | Planned |
| View users and change their roles | Admin | Built |
| Role-based protection on dashboard routes | — | Planned |
| Request to borrow a game | Members | Planned |
| Approve or deny a request | Staff, Admin | Planned |
| Record checkout, return, and condition inspection | Staff, Admin | Planned |
| Report damage or missing pieces | Staff, Admin | Planned |
| Live dashboard statistics | Member, Staff, Admin | Planned |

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

### Entity Relationship Diagram

<!-- TODO: export the ERD from pgAdmin and place the image here -->

_ERD image to be added._

### Tables

Built:

- `roles` — available permission levels: `member`, `staff`, `admin`
- `users` — account information, with a foreign key to `roles`
- `categories` — game categories such as Strategy, Family, Party, or Mystery
- `board_games` — catalog information for each board game, with a foreign key to `categories`
- `game_copies` — individual physical copies and their conditions
- `comments` — member-written comments on a game
- `session` — session storage, created automatically by `connect-pg-simple`

Planned:

- `loans` — one row per borrowing, from request through return
- `loan_status_history` — every status change made to a loan
- `damage_reports` — missing pieces, damage, and repair information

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

Items marked with `*` are planned and not yet built.

### Member

- Create an account and sign in
- Browse and sort the game catalog
- View game details and published comments
- Write comments about a game
- Edit or delete their own comments*
- Request an available game*
- Cancel a pending request*
- View current loans and loan history*

### Library Staff

- Add, edit, and deactivate games and categories
- View every comment
- Flag or hide an inappropriate comment*
- Reply to a comment*
- View pending loan requests*
- Approve or deny requests*
- Record when a game is checked out*
- Record when a game is returned*
- Inspect the condition of returned games*
- Report missing pieces or damage*
- Mark copies as available, damaged, or in repair*

### Admin/Owner

- Everything library staff can do
- View all users and assign or change their roles
- Delete any comment
- Add and manage physical game copies*
- View system activity and operational statistics*

## Main Workflows

### Loan Workflow (planned)

```text
Requested → Approved → Checked Out → Returned → Inspected
```

Additional statuses may include Denied, Cancelled, Overdue, and Needs Repair. Every change is recorded in `loan_status_history`, so a member can see where a request stands and how it got there.

### Comment Moderation

```text
Posted → Visible → Flagged* → Hidden* or Deleted
```

Comments are visible as soon as they are posted. Admins can delete any comment. Flagging and hiding are planned and will use the existing `active` column on `comments`.

### Typical Member Journey

1. A member browses the catalog.
2. The member opens a game's detail page.
3. The member signs in or creates an account.
4. The member writes a comment about the game.
5. The member requests a free loan.*
6. Library staff review and approve the request.*
7. Staff record the checkout when the member picks up the game.*
8. The member returns the game.*
9. Staff inspect the copy and update its condition.*
10. The game becomes available again, if no repair is needed.*

## Navigation

Public pages:

- [Home](https://game-shelf-3tob.onrender.com/)
- [Catalog](https://game-shelf-3tob.onrender.com/games)
- [Game details](https://game-shelf-3tob.onrender.com/games/CATAN)
- [Login](https://game-shelf-3tob.onrender.com/login)
- [Registration](https://game-shelf-3tob.onrender.com/registration)
- [404 error page](https://game-shelf-3tob.onrender.com/page-that-does-not-exist)

Requires signing in:

- [Dashboard](https://game-shelf-3tob.onrender.com/dashboard) — renders the member, staff, or admin view based on role
- [Manage categories](https://game-shelf-3tob.onrender.com/dashboard/categories)
- [Add category](https://game-shelf-3tob.onrender.com/dashboard/categories/add-category)
- [Edit category](https://game-shelf-3tob.onrender.com/dashboard/categories/1/edit)
- [Manage games](https://game-shelf-3tob.onrender.com/dashboard/games)
- [Add game](https://game-shelf-3tob.onrender.com/dashboard/games/add-game)
- [Edit game](https://game-shelf-3tob.onrender.com/dashboard/games/CATAN/edit)
- [All comments](https://game-shelf-3tob.onrender.com/dashboard/all-comments)
- [All users](https://game-shelf-3tob.onrender.com/dashboard/users)

## Course Requirements

| Requirement | GameShelf Implementation | Status |
|---|---|---|
| Related database tables | Roles, users, categories, board games, copies, comments | Built |
| Normalized schema with foreign keys | Foreign keys on every relationship, cascade rules on comments | Built |
| Multiple user roles | Member, Library Staff, Admin/Owner | Built |
| Authentication | Registration, login, sessions, bcrypt password hashing | Built |
| Server-side rendering | EJS views with layouts and partials | Built |
| Dynamic routing | Routes such as `/games/:boardGameId` | Built |
| MVC architecture | Separate models, views, and controllers | Built |
| Global error handler | Centralized handler with 404 and 500 pages | Built |
| Dynamic content management | Staff and admin manage games and categories | Built |
| User-generated content | Game comments stored in the database | Built |
| Admin dashboard | User list, role changes, comment moderation | Built |
| Deployment | Render with a connected PostgreSQL database | Built |
| Authorization | Role-based access to member, staff, and admin routes | Planned |
| Multi-stage workflow | Loan status workflow with history tracking | Planned |
| Validation | Server-side validation on every form | Partial |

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
│       ├── errors/
│       ├── forms/
│       └── partials/
├── server.js
├── nodemon.json
├── package.json
├── pnpm-lock.yaml
└── README.md
```

## Known Limitations

- Test user accounts are not created by `seed.sql`. They were registered by hand on the deployed site, so a fresh, empty database has no accounts until someone signs up.
- Dashboard routes are not yet protected by role. Any visitor can reach the game, category, user, and comment management pages, and the role-update endpoint is not restricted to admins. This is the next item to fix.
- The loan workflow is not implemented. There is no `loans` table, and the request-to-borrow page is a template with no route behind it.
- The "Damage Reports", "All Requests", and "My Requests" links in the navigation point to pages that do not exist yet.
- Members cannot edit or delete their own comments; only an admin can delete a comment.
- Dashboard statistics are placeholder zeros rather than live database counts.
- The add and edit forms for games and categories have no server-side validation.
- The `/test-error` route is still reachable in production and should be removed before submission.
- Several view files are empty placeholders: the loan views, the damage report views, the copies page, and the 403 page.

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

**Next Steps**

- **Authorization:** add a `requireRole(...roles)` middleware, protect the staff and admin routes under `/dashboard`, and render the 403 page for signed-in users without permission.
- **Loan tables:** create `loans` and `loan_status_history`, and add cascade or set-null rules to the existing foreign keys.
- **Request a loan:** route the request-to-borrow page, handle `POST /loans`, and record the first status history entry.
- **Member loans:** list a member's own loans at `/dashboard/my-loans`, and show a single loan with its full status history.
- **Staff queue:** list pending requests at `/dashboard/all-requests`, and let staff approve or deny them.
- **Checkout and return:** record checkout, return, and condition inspection, update each copy's condition and availability, and file damage reports.
- **Comments:** let members edit and delete their own comments, let staff and admin reply, and flag or hide comments using the existing `active` column.
- **Dashboards:** replace the placeholder counts with live queries for the member, staff, and admin views.
- **Validation:** add server-side validation to the game, category, and loan forms, plus matching client-side attributes on every form.
- **Security:** harden the session configuration, and remove the `/test-error` route before submission as well as testing accounts.
- **Documentation:** add the pgAdmin ERD, and keep the known limitations list current.




