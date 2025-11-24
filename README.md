
# Leave Lite — GitHub Pages-ready PWA (Free Leave Filing App)

This is the full, **no-backend** leave filing app ready for GitHub Pages. It works offline and is installable as a PWA.

## Deploy to GitHub Pages (3 steps)
1. Create a new **public** repository on GitHub (e.g., `leave-lite-web`).
2. Upload all files in this folder to the repo root and **Commit changes**.
3. Go to **Settings → Pages** → set **Source** to `main` and **Folder** to `/ (root)`, then **Save**.

Your app will be live at: `https://<username>.github.io/<repo-name>/`.

### Custom Domain (optional)
- Rename `CNAME.sample` to `CNAME` and put your domain in it (e.g., `leave.yourcompany.com`).
- Point your domain’s DNS `CNAME` to `username.github.io`.

## Features
- Submit leave requests; Manager approvals (PIN)
- Policy checks: entitlement, carry-over, weekends, blackout dates
- Requests table: search, filter, **CSV export**
- Calendar view & **ICS export** for approved leaves
- **Backup/Restore** (JSON)
- **PWA**: offline capable and installable

## Notes
- Data is stored in browser **LocalStorage** (per device). Use **Backup** to migrate.
- Attachments are stored base64; keep them small and non-confidential.
- For multi-user shared storage, integrate Firebase/Supabase/Apps Script.

## License
MIT — use, modify, and distribute freely.
