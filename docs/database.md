# Database

Postgres on Supabase. The portfolio reads from it and the dashboard writes to it. Images and the CV are in the `portfolio-images` bucket.

## ERD

```mermaid
erDiagram
  auth_users ||--o| admins : "is"
  categories ||--o{ projects : "has"
  categories |o--o{ services : "has"
  projects ||--o{ project_images : "has"
  projects ||--o{ project_tools : "made with"
  tools ||--o{ project_tools : "used in"
  services ||--o{ service_projects : "shows"
  projects ||--o{ service_projects : "shown in"
  projects |o--o{ interests : "pictured in"
  case_studies |o--o{ services : "linked from"
  case_studies |o--o{ experiences : "linked from"
  case_studies ||--o{ case_study_personas : "has"
  case_studies ||--o{ case_study_images : "has"

  admins {
    uuid id PK, FK
    text email
    text full_name
  }
  categories {
    bigint id PK
    text name
    text slug
    text description
    int display_order
  }
  projects {
    bigint id PK
    bigint category_id FK
    text title
    text slug
    text short_description
    text role
    text target_audience
    text status
    text live_url
    text github_url
    text external_url
    boolean is_featured
    text thumbnail_url
    text image_url
    int display_order
    timestamptz updated_at
  }
  project_images {
    bigint id PK
    bigint project_id FK
    text image_url
    text storage_path
    text caption
    boolean is_cover
    int display_order
  }
  tools {
    bigint id PK
    text name
    text slug
    text category
    text icon_url
    int display_order
  }
  project_tools {
    bigint project_id PK, FK
    bigint tool_id PK, FK
  }
  services {
    bigint id PK
    bigint category_id FK
    bigint case_study_id FK
    text name
    text slug
    text description
    text[] deliverables
    text status
    int display_order
  }
  service_projects {
    bigint service_id PK, FK
    bigint project_id PK, FK
  }
  experiences {
    bigint id PK
    bigint case_study_id FK
    text organization
    text role
    text period
    text[] highlights
  }
  education {
    bigint id PK
    text institution
    text major
    text[] course_projects
  }
  skills {
    bigint id PK
    text name
    text category
    text page
  }
  profile {
    int id PK
    text full_name
    text title
    text email
    text cv_url
  }
  social_links {
    bigint id PK
    text platform
    text url
  }
  contact_messages {
    bigint id PK
    text name
    text email
    text project_type
    text subject
    text message
    boolean is_read
    boolean is_resolved
    timestamptz created_at
  }
  case_studies {
    bigint id PK
    text title
    text slug
  }
  case_study_personas {
    bigint id PK
    bigint case_study_id FK
    text name
  }
  case_study_images {
    bigint id PK
    bigint case_study_id FK
    text kind
    text image_url
  }
  interests {
    bigint id PK
    bigint project_id FK
    text name
  }
  languages {
    bigint id PK
    text name
    text level
  }
  process_steps {
    bigint id PK
    text name
    text description
  }
```

A category that still has projects can't be deleted. Deleting a project deletes its images and tool links with it.

## Login

- Supabase Auth checks the email and password. There is no sign-up page.
- After the login the dashboard asks the database function `is_admin()`. An account that isn't in `admins` is logged out.
- The database checks the same thing again on every write, so hiding a page isn't what protects the data.

## Who can do what

RLS is on for every table.

| | Visitor | Logged in, not admin | Admin |
| --- | --- | --- | --- |
| Published projects and services, and the rest of the portfolio | read | read | everything |
| Drafts, with their images and tools | no | no | everything |
| `contact_messages` | send only | send only | read, change, delete |
| `admins` | no | no | read |
| Files in `portfolio-images` | view | view | upload, replace, delete |
| `save_project()` | no | no | yes |

## Saving a project

`save_project()` saves the project, its images and its tools in one step. If one part fails, nothing is saved.

## Contact form

The database refuses a message with a missing name, a wrong email, or a text under 10 or over 3000 letters. The same email can send 3 messages in 10 minutes, and the form takes 40 messages an hour from everyone together.
