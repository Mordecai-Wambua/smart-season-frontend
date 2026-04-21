# SmartSeason Field Monitoring System (Frontend Client)

A fast, responsive, and role-driven Next.js web application built to manage and monitor agricultural fields. Designed as the client-facing half of the SmartSeason system, this app provides real-time data synchronization, dynamic role-based interfaces, and highly optimized server interactions.

## Tech Stack
* **Framework:** Next.js (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS v4
* **State & Data Fetching:** TanStack React Query (v5) & Axios
* **Authentication:** NextAuth.js (Custom Credentials Provider for JWTs)
* **Icons:** Lucide React

---

## Setup Instructions

### Prerequisites
* Node.js (v18+ recommended)
* The [SmartSeason Backend API] running locally (or pointing to a deployed backend)

### 1. Clone & Install
Clone the repository and install dependencies:
```bash
git clone https://github.com/Mordecai-Wambua/smart-season-frontend
cd smartseason-frontend
npm install
```

### 2. Environment Variables
Create a .env.local file in the root directory and add the following configuration:

```Code snippet
# The URL of your Django backend API
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
# Generate a random string for this (e.g., using `openssl rand -base64 32`)
NEXTAUTH_SECRET=your_super_secret_jwt_encryption_key
```

### 3. Run the Application
Start the development server:

```Bash
npm run dev
Open http://localhost:3000 in your browser to view the application.
```

### Design Decisions
1. **TanStack Query for Server State:**
Instead of relying on heavy global state managers (like Redux) or excessive useEffect hooks, the app uses `React Query`. This provides automatic caching, background refetching, and allows for instant UI updates via `queryClient.invalidateQueries()` the moment a field is created or updated.

2. **Debounced API Searching:** To prevent hammering the backend API with requests on every keystroke, the Master Directory implements a custom useDebounce hook. The UI updates instantly for a snappy user experience, but the actual network request is deferred until the user stops typing for 500ms.

3. **Seamless Pagination:** When navigating through pages in the Master Directory, the UI utilizes React Query's `keepPreviousData`. This ensures the table/list doesn't flash empty or show a loading spinner during the network request, maintaining visual continuity for the user.
   
4. **Strict Role-Based Access Control (RBAC):** The Next.js layout intelligently consumes the user's role from the NextAuth session. Navigation links (like the Master Directory and Settings), creation forms, and agent-assignment dropdowns are completely stripped from the DOM if the user is not an ADMIN, ensuring a clean, focused UI for Field Agents.


### Assumptions Made
- API Handles the Heavy Lifting: The frontend assumes the backend is responsible for complex data manipulation (e.g., computing the "At Risk" status or paginating thousands of fields). The frontend acts purely as a presentation and mutation layer.

- Graceful Degradation on Dates: Since Admins can register fields before planting them, the frontend assumes planting_date can be null and defensively renders fallback text ("Not planted yet") rather than crashing the JavaScript Date parser.
s
- Decoupled Auth Lifecycle: NextAuth is strictly handling the Next.js session cookie, but relies entirely on the Django backend to validate the initial credentials and issue the JWT pair.