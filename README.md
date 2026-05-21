# 🌐 Modern Reddit Clone

A full-stack, fully responsive Reddit clone built from the ground up using **Next.js (App Router)**, **MongoDB**, and **Better Auth**. This project features a modern 2026 glassmorphic UI design, real-time voting, inline commenting, and dynamic post creation (supporting text, images via Base64, and links).

---

## 🚀 Key Features
*   **Secure Authentication:** Powered by Better Auth with a custom MongoDB adapter.
*   **Dynamic Feed:** Sort posts by "New" or "Popular".
*   **Rich Media Posts:** Upload text, external links, or image files directly into the feed.
*   **Infinite Range Voting System:** Authentic Reddit-style voting where users can upvote/downvote (+1/-1), calculating dynamic, unbounded post scores.
*   **Inline Accordion Comments:** View and reply to comments directly from the main feed without leaving the page.
*   **Modern UI/UX:** Styled with Tailwind CSS, utilizing glassmorphism, ambient gradients, and smooth micro-animations.

---

## 🛠️ Tech Stack
*   **Frontend & Backend:** [Next.js 16+ (App Router)](https://nextjs.org/)
*   **Database:** [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/)
*   **Authentication:** [Better Auth](https://better-auth.com/)
*   **Styling:** Tailwind CSS + `lucide-react` for icons
*   **Fonts:** Inter (Google Fonts)

---

## 📂 Project Architecture & Routes

The application functions as a monolithic web app utilizing Next.js Serverless Route Handlers, meaning both the frontend and backend live within the same repository.

### 🌐 Frontend Routes (Pages)
*   `/` **(Home):** The main feed. Displays a list of posts with options to sort (New/Top). Clicking a post expands the inline comment section.
*   `/create-community` **(Create Community):** A dedicated form page allowing authenticated users to establish a new subreddit-style community.
*   `/submit` **(Submit Post):** The post creation hub. Features tabs for selecting post types (Text, Image, or Link) and linking them to existing communities.
*   `/post/[id]` **(Post Details):** A standalone, dedicated page for viewing a single post and its entire comment thread.

### 🔌 Backend API Endpoints (Next.js Routes)
*   **`GET /api/posts`**: Fetches the global feed of posts. Accepts `?sort=new` or `?sort=popular`.
*   **`POST /api/posts`**: Creates a new post (handles text, image DataURLs, and links).
*   **`GET /api/posts/[id]`**: Retrieves details for a specific post.
*   **`POST /api/posts/[id]/vote`**: Core voting logic. Calculates the user's vote state (upvote/downvote/toggle) and dynamically updates the total score.
*   **`GET/POST /api/posts/[id]/comments`**: Fetches or creates comments for a specific post.
*   **`GET/POST /api/communities`**: Fetches all communities or creates a new one.
*   **`/api/auth/[...all]`**: Better Auth catch-all route managing sessions, registration, and logins.

---

## 🚀 Getting Started (Local Setup)

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd redditclonee
npm install
```

### 2. Environment Variables
Create a `.env.local` file in the root directory and add the following keys. You will need a MongoDB connection string.
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/redditclone
NEXT_PUBLIC_API_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_super_secret_key_here
BETTER_AUTH_URL=http://localhost:3000
```

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📖 User Guide: How to Navigate & Use

Here is a step-by-step guide to testing and experiencing the application:

### Step 1: Authentication
1. Click the **Log In / Sign Up** button in the top navigation bar.
2. Register a new account. Better Auth handles this seamlessly and stores your session securely.

### Step 2: Create Your First Community
Before you can post, you need a place to post it!
1. From the Home page, look at the right-side sidebar and click **"Create Community"** (or navigate to `/create-community`).
2. Give your community a unique name (e.g., `webdev`, `gaming`) and a description.
3. Click **Create**.

### Step 3: Make Your First Post
1. Click the **"Create Post"** button in the navbar (or go to `/submit`).
2. Use the dropdown menu to **Select the community** you just created.
3. Choose your post type using the tabs:
   *   **Text:** Write a standard text post.
   *   **Image:** Upload an image file from your computer (it will be previewed instantly).
   *   **Link:** Paste an external URL you want to share.
4. Click **Publish**. You will be redirected to the Home page where your post is now live!

### Step 4: Engage (Voting & Commenting)
*   **Voting:** Click the Up (ArrowUp) or Down (ArrowDown) arrows next to your post. Notice how clicking the same arrow twice removes your vote, and clicking the opposite arrow reverses it. The score updates instantly!
*   **Inline Comments:** Click directly on the post from the Home page. It will expand natively (without redirecting you) to reveal the comment thread. Type a comment and hit Post.
*   **Direct Sharing:** Click the "Comments" button to be taken to the dedicated Post Details page (`/post/[id]`), which is perfect for sharing direct links to specific content.

---

## 🗄️ Database Schema Summary
*   **User:** Handled automatically by Better Auth (`String` IDs).
*   **Community:** Stores the name, description, and the creator's ID.
*   **Post:** Stores title, content, community reference, `score` (calculated automatically), `postType` (text/image/link), and `mediaUrl`.
*   **Comment:** Text linked to an author and a specific Post.
*   **Vote:** A unique junction model enforcing a strict compound index (`{ user: 1, post: 1 }`) to guarantee 1 vote per user per post.
