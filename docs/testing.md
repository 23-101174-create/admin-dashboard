# Testing

These ran in Chrome on a local copy of the database that uses the same SQL files and rules, with sample records only.

## Database rules

- [x] Visitor, non-admin and admin each see the right number of projects, images and services when some are drafts
- [x] Visitor and non-admin can't add, change or delete anything in the portfolio tables
- [x] Visitor and non-admin can't read messages or `admins`, make themselves admin, upload files or call `save_project()`
- [x] A wrong email, a short or long text and a 4th message in 10 minutes are refused
- [x] Running `01-dashboard.sql` twice keeps the data

## Dashboard

- [x] Projects: search, filters, sorting, pages, add, edit, draft, publish, delete
- [x] Images: several at once, progress, cover, order, replace, remove, wrong type, over 5 MB, broken file
- [x] An image that another project uses stays when one project is deleted
- [x] Categories, skills, tools, services, education and experience: add, edit, order, delete
- [x] Messages: read, unread, resolved, search, filter, delete
- [x] Settings: save, social links, CV, password
- [x] Clicking save twice adds one record
- [x] Empty fields, wrong links and repeated names show a message next to the field
- [x] Loading, empty, nothing found and no connection
- [x] Widths from 320 to 1440 with nothing cut off

## Portfolio

- [x] 60 of 61 pages have the same content before and after connecting Supabase. Contact only got length limits and a hidden spam field
- [x] The portfolio still opens with its own content when Supabase can't be reached
- [x] A new project, category, service, tool and job show on the website, and a draft doesn't
- [x] The contact form saves the message and keeps the text if sending fails

## On the live project

- [x] Back up every table and the stored files, then restore the backup in an empty database and compare it
- [x] Run `01-dashboard.sql` in one transaction. All 25 projects, 92 images, 4 categories and 5 services stayed and are published
- [x] Upload the 99 portfolio files and compare each one with the original
- [x] Open every page with the real records, also at 390 and 834 wide
- [x] Add, edit and delete a sample project with images, category, skill, tool, service, education and experience
- [x] A published sample project shows on the portfolio and a draft doesn't
- [x] Send a sample message from the portfolio, then read, resolve and delete it in the dashboard
- [x] A wrong login is refused and every page sends visitors to the login
- [x] A visitor can't upload files, add records or read `admins`
- [x] Every original record is the same after the tests
- [ ] Open `/projects/new` on admin.rawdaehab.com and refresh
- [ ] Open the dashboard on a real phone
