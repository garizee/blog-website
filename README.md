# BlogSpace - AI-Powered Blogging Platform

A full-stack blogging platform built with Next.js and Supabase, featuring AI-generated post summaries.

## Tech Stack
- **Frontend + Backend:** Next.js 16 (App Router)
- **Database + Auth:** Supabase
- **AI Integration:** Google Gemini AI API
- **Deployment:** Vercel
- **Styling:** Tailwind CSS

## Features
- Three user roles: Author, Viewer, Admin
- Create, edit, and view blog posts
- AI-generated ~200-word summaries on post creation
- Comment system
- Search and pagination
- Role-based access control

## Project Setup

### 1. Clone the repository
git clone https://github.com/yourusername/blog-website.git
cd blog-website

### 2. Install dependencies
npm install

### 3. Set up environment variables
Create a `.env.local` file in the root directory:
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GOOGLE_AI_API_KEY=your_google_ai_key

### 4. Set up Supabase Database
Run the SQL from the database setup section in Supabase SQL Editor.

### 5. Run locally
npm run dev

Open http://localhost:3000

## Deployment Steps
1. Push code to GitHub
2. Go to vercel.com and import the GitHub repository
3. Add all 4 environment variables in Vercel dashboard
4. Click Deploy

## User Roles
- **Viewer:** Can read posts, read summaries, comment
- **Author:** Can create posts, edit their own posts, view comments
- **Admin:** Can view all posts, edit any post, monitor comments

## To change a user role
Run this in Supabase SQL Editor:
update public.users set role = 'author' where email = 'user@email.com';
