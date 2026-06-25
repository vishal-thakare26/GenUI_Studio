### **Unit 2 Spec: Authentication**

**Goal**
Integrate Clerk authentication to secure the application, ensuring that only authenticated users can access the generation tools and history, while unauthenticated users are strictly blocked and redirected to the sign-in flow.

**Design**

* **Structure:** Utilize Next.js route groups (`/(auth)`) to cleanly isolate the sign-in and sign-up pages from the core application UI.
* **Visuals:** Leverage Clerk's drop-in `<SignIn />` and `<SignUp />` components, passing the project's specific design tokens (e.g., `--color-bg-base`, `--color-accent-default`) into Clerk's `appearance` prop so the auth modals natively match GenUI Studio's warm-dark theme.
* **Header Integration:** Replace the static avatar placeholder in the navigation header with Clerk's `<UserButton />`, which automatically handles the user's profile image and provides a dropdown menu for signing out.

**Implementation**

* **1. Environment Configuration**
* Create a `.env.local` file in the project root.
* Add the required Clerk keys: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
* Define the routing environment variables so Clerk knows where to redirect users:
* `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`
* `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`
* `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/generate`
* `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/generate`




* **2. Layout & Provider Setup**
* In `app/layout.tsx`, wrap the entire `<html>` or `<body>` content with the `<ClerkProvider>`.
* Configure the `<ClerkProvider>` `appearance` prop to enforce a dark base theme, mapping the primary color to the `--color-accent-default` hex value so Clerk's native buttons match the GenUI Studio brand.


* **3. Route Protection (Middleware)**
* Create `middleware.ts` in the project root.
* Import `clerkMiddleware` and `createRouteMatcher` from `@clerk/nextjs/server`.
* Define a route matcher for the explicitly protected routes: `/generate`, `/history`, `/api/generate`, `/api/history`, and `/api/usage`.
* Within the middleware export, verify the session. If a user attempts to access these routes without a session, trigger Clerk's `auth().protect()` to redirect page requests to `/sign-in` or return a `401 Unauthorized` for API routes.


* **4. Auth Pages Construction**
* Create `app/(auth)/sign-in/[[...sign-in]]/page.tsx` and export a centered `<SignIn />` component.
* Create `app/(auth)/sign-up/[[...sign-up]]/page.tsx` and export a centered `<SignUp />` component.
* Ensure both pages render within the center of the main layout, utilizing Tailwind flex/grid utilities for vertical and horizontal alignment.


* **5. Header State Wiring**
* In `components/layout/Header.tsx`, import `<SignedIn>`, `<SignedOut>`, and `<UserButton />` from `@clerk/nextjs`.
* Update the right side of the header:
* Inside `<SignedOut>`, render a basic "Sign In" link button pointing to `/sign-in`.
* Inside `<SignedIn>`, render the `<UserButton />`.





**Dependencies**

* `@clerk/nextjs`

**Verification Checklist**

* [ ] The project builds successfully with no TypeScript or ESLint errors.
* [ ] Attempting to navigate directly to `localhost:3000/generate` while logged out immediately redirects to the `/sign-in` page.
* [ ] The sign-up and sign-in flows function properly using Google OAuth and email/password methods.
* [ ] Upon successful sign-in, the user is redirected automatically to `/generate`.
* [ ] The navigation header dynamically updates: showing "Sign In" when logged out, and the user's avatar when logged in.
* [ ] Clicking the user avatar allows the user to click "Sign out", which successfully ends the session and redirects them back to `/sign-in`.
* [ ] Making a direct GET or POST request via an API tool (like Postman/cURL) to `/api/generate` without auth headers yields a 401 status code.