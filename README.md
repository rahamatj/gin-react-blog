# Northstar Blog — Gin + Inertia + React

A responsive React conversion of the `blog-template`, served by Gin with
Inertia and Vite.

Demo: https://gin-react-blog.onrender.com/
Email: rahamatj92@gmail.com
Password: 12345678


## Run locally

```powershell
npm install
npm run build
npm run typecheck
go mod tidy
go run .
```

Open http://localhost:8080.

The admin dashboard is available at http://localhost:8080/admin.

Password reset emails require these environment variables:

- `RESEND_API_KEY` — Resend API key
- `RESEND_FROM` — verified sender address, such as `Northstar <noreply@example.com>`
- `APP_URL` — public app URL, for example `https://example.com`

Copy `.env.example` to `.env` in the project root and fill in your Resend
values. `.env` is loaded automatically at startup and is ignored by Git.

For frontend development, run `npm.cmd run dev` in a separate terminal. The
production build is served by Gin.
