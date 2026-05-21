# RedditClone - Complete Knowledge Base & System Architecture

> **AI Context Note:** If you are an AI assistant analyzing this project in the future, start by reading this file. It contains the complete architectural map, database schemas, routing logic, and design philosophies used to build this application.

## 1. Project Overview & Tech Stack
This project is a modern, responsive Reddit clone built as a monolithic web application. It handles both frontend rendering and backend API logic within the same repository.

*   **Framework:** Next.js 16+ (App Router) with Turbopack.
*   **Database:** MongoDB.
*   **ORM / ODM:** Mongoose.
*   **Authentication:** Better Auth (specifically configured with `@better-auth/mongo-adapter`).
*   **Styling:** Tailwind CSS (configured for modern 2026 aesthetics: glassmorphism, rounded-3xl corners, ambient gradients).
*   **Icons:** `lucide-react`.
*   **Fonts:** Inter (Loaded via `next/font/google`).

---

## 2. Database Models & Schema Relationships
All database models are located in `src/models/`. Mongoose is used to enforce schemas. 
**CRITICAL NOTE FOR AI:** Better Auth handles the `User` collection and generates its own User documents using `String` IDs. Therefore, all other models in this project reference Users via `String` (instead of Mongoose `ObjectId`).

### `Community.js` (Subreddits)
*   **Fields:**
    *   `name` (String, unique): The subreddit name (e.g., "nextjs").
    *   `description` (String): What the community is about.
    *   `creator` (String): The Better Auth User ID of the person who created it.
*   **Behavior:** Users can create these. Posts are linked to specific communities.

### `Post.js` (Main Content)
*   **Fields:**
    *   `title` (String): Title of the post.
    *   `content` (String): Text body of the post.
    *   `author` (String): Better Auth User ID.
    *   `community` (ObjectId): References the `Community` model.
    *   `score` (Number): The aggregated voting score (upvotes - downvotes). Default is 0.

### `Comment.js` (Discussion Threads)
*   **Fields:**
    *   `content` (String): The comment text.
    *   `author` (String): Better Auth User ID.
    *   `post` (ObjectId): References the `Post` the comment belongs to.
    *   `parentId` (ObjectId, optional): References the parent `Comment` for nested reply chains. Null for top-level comments.
*   **Behavior:** Supports unlimited nested replies via parentId references. The API automatically assembles flat database comments into a nested tree structure for frontend consumption.

### `Vote.js` (Voting System)
*   **Fields:**
    *   `user` (String): Better Auth User ID.
    *   `post` (ObjectId): References the `Post`.
    *   `type` (String, enum: `['upvote', 'downvote']`).
*   **Logic:** A compound unique index (`{ user: 1, post: 1 }`) ensures a single user can only have one active vote per post. The API toggles/switches these records dynamically.

---

## 3. Backend Architecture: API Routes
The backend relies heavily on Next.js Route Handlers (`src/app/api/...`). 
**Next.js 15+ Rule:** Route parameters like `params.id` are Promises and are ALWAYS unwrapped via `(await params).id`.

*   **`/api/auth/[...all]/route.js`**
    *   The Better Auth catch-all route. Handles login, registration, and session management.
*   **`/api/communities/route.js`**
    *   `GET`: Returns all communities.
    *   `POST`: Creates a new community. Requires `auth.api.getSession()`.
*   **`/api/posts/route.js`**
    *   `GET`: Fetches posts. Accepts `?sort=new` or `?sort=popular`. Populates `author` and `community`.
    *   `POST`: Creates a post. Requires authentication.
*   **`/api/posts/[id]/route.js`**
    *   `GET`: Fetches a single post by ID.
*   **`/api/posts/[id]/vote/route.js`**
    *   `POST`: Calculates voting logic. Finds existing `Vote`. If `type` matches, deletes the vote (toggles off). If `type` differs, updates it. Else, creates a new vote. Updates `post.score` based on `countDocuments`.
*   **`/api/posts/[id]/comments/route.js`**
    *   `GET`: Fetches comments for a specific post and returns them in a nested tree structure with `replies` arrays.
    *   `POST`: Creates a comment for a post. Accepts an optional `parentId` to create replies to existing comments. Requires authentication.

### Dynamic Community Page
*   **`/r/[community]/page.js`**: Server component that renders all posts from a specific community. Fetches community data and filters posts automatically, supporting all the same sorting features as the home page.

---

## 4. Frontend Structure & UI Components
The frontend uses Client Components (`'use client';`) extensively for interactivity.

### Key Components
*   **`Navbar.js` (`src/components/Navbar.js`)**
    *   Handles top-level navigation.
    *   Controls the state for Better Auth Login / Sign Up Modals.
    *   Uses a sticky glassmorphic design (`bg-white/70 backdrop-blur-md`).
*   **`PostItem.js` (`src/components/PostItem.js`)**
    *   The core reusable UI block for Posts.
    *   Implements an **Inline Accordion Comment System**. Clicking the post expands it to dynamically fetch and display comments directly in the feed without redirecting the user.
    *   Integrates the `CommentThread` component for nested comment rendering.
*   **`CommentThread.js` (`src/components/CommentThread.js`)**
    *   Recursive component that renders nested comment threads with reply functionality.
    *   Can handle unlimited nesting depth while maintaining proper visual hierarchy with indentation.
    *   Manages reply form state and handles optimistic updates when new comments are created.

### Pages
*   **`Home` (`src/app/page.js`)**
    *   Main Feed. Fetches data from `/api/posts`.
    *   Contains sorting toggles (New/Top) and a right-side sticky sidebar with community listings and navigation.
*   **`Create Community` (`src/app/create-community/page.js`)**
    *   Form to establish a new subreddit.
*   **`Submit Post` (`src/app/submit/page.js`)**
    *   Form to create a post. Fetches available communities to populate a dropdown selector.
*   **`Community Page` (`src/app/r/[community]/page.js`)**
    *   Dynamic page that shows only posts from a specific subreddit.
    *   Maintains all the same features as the home page including sorting and inline comment expansion.
*   **`Post Details` (`src/app/post/[id]/page.js`)**
    *   Dedicated standalone page for viewing a specific post and its comments (useful for sharing direct links).
    *   Uses the `CommentThread` component to render fully nested comment threads.

---

## 5. Design Philosophy (2026 Modern Aesthetic)
The UI heavily diverges from standard flat, rigid designs. It follows a "2026 SaaS/Premium" design language:
1.  **Glassmorphism & Soft Lighting:** Heavy use of `backdrop-blur-md`, `bg-white/80`, and glowing shadows (`shadow-orange-500/30`).
2.  **Rounded Geometry:** Hard edges are eliminated. Components utilize `rounded-2xl` and `rounded-3xl` radii.
3.  **High-Contrast Inputs:** Inputs use explicit `text-gray-900` over `bg-gray-50/50` blocks to ensure extreme readability and avoid generic UI looks. Submit buttons inside textareas are absolutely positioned at the bottom right.
4.  **Micro-animations:** Nearly every element contains `transition-all duration-300`. Hovering over cards lifts them (`hover:-translate-y-0.5`). Icons like `ChevronDown`/`ChevronUp` animate naturally.
5.  **Ambient Canvas:** The root body (`src/app/layout.js`) features a fixed dot-pattern radial gradient overlaid with a subtle orange ambient splash for immense visual depth.

---

## 6. How to Continue Development
If you are an AI picking this up:
1.  **Check `.env`:** Ensure `MONGODB_URI`, `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` are defined.
2.  **Next Features to Implement (MVP Complete - These are Post-MVP Enhancements):**
    *   **User Profiles:** Creating `/u/[username]` to see a user's post history and comment history.
    *   **Image Uploads:** Add proper cloud storage for image uploads instead of base64 encoding.
    *   **Search Functionality:** Implement search across posts, communities, and users.
    *   **Moderation Tools:** Add community moderation features for creators.
    *   **User Karma:** Track and display user karma scores based on post and comment votes.
    *   **Notifications:** Add in-app or email notifications for replies to comments.