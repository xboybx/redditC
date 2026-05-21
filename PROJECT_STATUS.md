# Reddit Clone - Project Status & Knowledge Base

## Current Status
**Phase:** Core Architecture & MVP Implementation (MVP 100% Complete!)

The full MVP implementation is now complete. All core features from the project specifications have been successfully implemented. The application includes dynamic community pages, fully nested comments, and complete authentication flow.

### What is Completed:
1. **Database & Schema (MongoDB/Mongoose)**
   - `User`: Handled completely via **Better Auth** (using `@better-auth/mongo-adapter`).
   - `Community`: Subreddits (`creator` uses String for Better Auth user IDs).
   - `Post`: The main content blocks. Tracks `score`.
   - `Comment`: **(UPDATED)** Nested discussion elements with `parentId` support for unlimited reply chains.
   - `Vote`: A dedicated model storing `user`, `post`, and `type` ('upvote'/'downvote') with a compound index to ensure one vote per user per post.
2. **Backend API Routes (Next.js Route Handlers)**
   - `/api/auth/[...all]`: Universal Better Auth handler (fully wired and functional).
   - `/api/communities`: Fetch and create securely using `auth.api.getSession()`.
   - `/api/posts`: Fetch feed, filter by 'new' or 'popular', and create posts.
   - `/api/posts/[id]/vote`: Securely creates/updates `Vote` records and recalculates post scores.
   - `/api/posts/[id]/comments`: **(UPDATED)** Fetch and create nested comments with automatic thread building.
3. **Frontend UI (React/Tailwind)**
   - **Authentication**: Fully functional Navbar with Better Auth Log In / Sign Up / Log Out functionality (session management complete).
   - Create Community (`/create-community`) and Create Post (`/submit`) pages - both fully functional and secure.
   - **Community Pages**: Dynamic `src/app/r/[community]/page.js` for viewing posts filtered by community.
   - Inline Accordion Comments: Clicking a post on the homepage instantly expands it inline to reveal the comment discussion thread.
   - **Nested Comments UI**: Recursive `CommentThread` component that renders unlimited reply chains with reply functionality.
   - Post Details Page (`/post/[id]`) with fully functional comment submission and nested viewing.
   - Real-time voting via optimistic score updates on both the Feed and Post Details pages.
   - Dynamic Skeleton Loaders during data fetch to prevent layout shifts.
   - Community links throughout the UI that navigate to dedicated community pages.
4. **Environment Context**
   - Configured `.env.local` to use secure, environment-based configuration instead of hardcoded strings.

---

## Future Roadmap / Next Steps (Post-MVP Enhancements)
Now that the core MVP is complete, future sessions could focus on:
1. **User Profiles**: Creating `/u/[username]` to see a user's post history and comment history.
2. **Image Uploads**: Add proper cloud storage for image uploads instead of base64 encoding.
3. **Search Functionality**: Implement search across posts, communities, and users.
4. **Moderation Tools**: Add community moderation features for creators.
5. **User Karma**: Track and display user karma scores based on post and comment votes.
6. **Notifications**: Add in-app or email notifications for replies to comments.

---

## Knowledge Base / Technical Decisions

- **Why Next.js API Routes over Express?**
  By utilizing Next.js Serverless Route Handlers (`app/api/*`), we eliminate the need to run and deploy a separate Node.js/Express backend. It allows for a unified monolithic repository that easily scales.
  
- **How Voting Works:**
  Instead of a simple integer, we store `upvotes` and `downvotes` as arrays containing User IDs. When a user votes, we remove their ID from both arrays (to reset previous votes), push their ID to the appropriate array, and calculate the total `score` dynamically (`upvotes.length - downvotes.length`).

- **Securing Routes:**
  We use a custom `verifyToken` utility (`src/lib/auth.js`) that parses the `Authorization: Bearer <token>` header, decodes the JWT using our `JWT_SECRET`, and injects the user context into protected API routes.

*(This file should be updated at the end of future sessions to maintain a clear context of the project's evolution.)*