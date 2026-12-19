# Submission

## Video

1. The Figma file and the prototype
2. The ERD and the tables in Supabase
3. RLS and the policies
4. Open a dashboard page without a login
5. A wrong password, then the right one
6. Overview and its numbers
7. Search, filter and sort the projects
8. Add a project with a few images and show the progress
9. Choose the cover, change the order and save it as a draft
10. Show that the draft isn't on the portfolio, then publish it
11. Edit the project, then delete it
12. Categories, with the order
13. Skills, tools, services, education and experience
14. Send a message from the portfolio and open it in the dashboard
15. Settings and the CV
16. The dashboard on a phone, then log out

Use sample messages in the video, and don't show the password or real messages.

## Requirements

| Requirement | Where |
| --- | --- |
| Design and prototype | Figma file |
| Login and protected pages | `src/pages/Login`, `src/components/Private` |
| Real numbers | `src/pages/Overview` |
| Add, read, edit and delete | Every page in `src/pages` |
| Image upload | `src/hooks/useImages.js`, `src/data/storage.js` |
| Search, filters, sorting and pages | `src/pages/Projects/Projects.js` |
| Related tables and ERD | [database.md](database.md) |
| Database security | [database.md](database.md), `supabase/` |
| Contact messages | `src/pages/Messages` |
| Works on phone, tablet and desktop | [testing.md](testing.md) |
| Connected portfolio | [personal-portfolio](https://github.com/23-101174-create/personal-portfolio) |

## Links to send

- [ ] Figma design, with view access for anyone who has the link
- [ ] Figma prototype
- [ ] This repository and the portfolio repository
- [ ] admin.rawdaehab.com
- [ ] portfolio.rawdaehab.com
- [ ] The video

## Access for the evaluator

Send the dashboard email and password in a private message only, never in a repository, a document or the video. Use a separate admin account for this: add it in Authentication, add its row to `admins`, and delete it after the grade.
