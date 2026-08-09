# POS frontend

Next.js App Router POS workspace using Supabase Auth, Supabase Storage, Tailwind CSS, and shadcn/ui components.

```bash
cd frontend
npm install
npm run dev
```

It calls `http://localhost:8080/api` by default. Override it with a `.env.local` file:

```text
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```
