# RAWDA Admin Dashboard

The dashboard I use to manage the content of my portfolio, [portfolio.rawdaehab.com](https://portfolio.rawdaehab.com/). Built with React and Supabase.

- Figma design and prototype: [RAWDA Admin Dashboard](https://www.figma.com/design/0HGVWE50RyywUeTQlOPhSK)
- Database, ERD and security: [docs/database.md](docs/database.md)
- What I tested: [docs/testing.md](docs/testing.md)
- Video and submission list: [docs/submission.md](docs/submission.md)

## Run it

1. `npm install`
2. `npm start`, then open [localhost:3001](http://localhost:3001)

`npm run build` makes the production files in the `build` folder.

## Pages

| Page | What I can do there |
| --- | --- |
| Overview | See the real numbers, the projects in every category, what changed last and the new messages |
| Projects | Search, filter, sort, add, edit, delete, save drafts, publish, upload and order images, choose the cover, add links |
| Categories | Add, edit, order, delete, and move the projects of a category before deleting it |
| Skills & Tools | Edit the About skills, the resume skills and the tools with their logos |
| Services, Education, Work Experience | Add, edit, order and delete |
| Contact Messages | Read, search, reply by email, mark as unread or resolved, delete |
| Settings | Profile, contact details, resume text, CV file, social links and password |

## Folders

```
src/components   parts used in more than one page
src/data         everything that reads from or writes to Supabase
src/hooks        loading, saving, forms, images and messages on the screen
src/pages        one folder for every page
src/styles       colours, fonts and base styles
supabase         the SQL files, in the order they run
docs             database, testing and submission notes
```

## Supabase

The project URL and the publishable key are in `src/data/supabase.js`. Both are made to be public: what people can read or change is decided by the database rules, not by the key. No password or secret key is in this repository.

To set up the database from zero:

1. SQL Editor: run `supabase/00-portfolio.sql`
2. Authentication, Users: add the admin user
3. SQL Editor: write that email in `supabase/00-admin.sql`, then run it
4. SQL Editor: run `supabase/01-dashboard.sql`
5. Authentication, Sign In / Providers, Email: turn off "Allow new users to sign up"

`01-dashboard.sql` copies the tables it touches to a private schema called `backup_dashboard` first, and running it again doesn't change the data.

## Put it online

1. `GENERATE_SOURCEMAP=false npm run build`
2. Make the subdomain `admin.rawdaehab.com` and open its folder
3. Upload everything that is inside `build`, with the hidden `.htaccess` file. It keeps pages like `/projects/new` working after a refresh
4. Supabase, Authentication, URL Configuration: add `https://admin.rawdaehab.com`
