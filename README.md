# Vistula Task Manager Extended

**Author:** Aliaksandr Rudzenia  
**Student ID:** 72786

## Deployed Application

- **Application:** https://72786-rudzenia.github.io/vistula-task-manager-extended/
- **Statistics page:** https://72786-rudzenia.github.io/vistula-task-manager-extended/statistics.html
- **Application info JSON:** https://72786-rudzenia.github.io/vistula-task-manager-extended/info.json

## Project Description

This project is an extended Task Manager web application built with HTML, CSS, JavaScript, GitHub Pages, and Supabase. It extends the basic Task Manager with task categories, category assignment, filtering, and a statistics page.

## Database Structure

The demonstration database uses two related tables.

### `categories`

| Column | Type | Requirements |
| --- | --- | --- |
| `id` | `BIGINT` | Primary key, automatically generated |
| `name` | `TEXT` | Required |

### `tasks`

| Column | Type | Requirements |
| --- | --- | --- |
| `id` | `BIGINT` | Primary key, automatically generated |
| `title` | `TEXT` | Required |
| `description` | `TEXT` | Optional |
| `completed` | `BOOLEAN` | Default `false` |
| `category_id` | `BIGINT` | Foreign key referencing `categories.id` |
| `nickname` | `TEXT` | Optional, kept from Task 1 |
| `due_at` | `TIMESTAMPTZ` | Optional, kept from Task 1 |

The SQL schema and RLS policies are in `database.sql`.

## Relationship Between Tasks and Categories

There is a one-to-many relationship between `categories` and `tasks`:

- One category can contain many tasks.
- Each task belongs to one category (or no category if `category_id` is `NULL`).
- `tasks.category_id` is a foreign key referencing `categories.id`.

## Supabase Configuration

Public configuration is stored in `config.json`:

```json
{
  "supabaseUrl": "[https://hfypmepstbkvsotlguvn.supabase.co](https://hfypmepstbkvsotlguvn.supabase.co)",
  "supabaseAnonKey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhmeXBtZXBzdGJrdnNvdGxndXZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NTUxODAsImV4cCI6MjExMjIzMTE4MH0.ZszmGuOq2wti2IHXORZ0xbUd81C-Oj2TPtJ6IBJmw_c"
}
```

Use a separate demonstration Supabase database or separate demonstration tables. Do not publish secret API keys, service role keys, or database passwords.

## Example REST API Requests

### Get all categories

```http
GET /rest/v1/categories?select=*
apikey: YOUR_SUPABASE_ANON_KEY
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

Example:

```bash
curl "[https://hfypmepstbkvsotlguvn.supabase.co/rest/v1/categories?select=](https://hfypmepstbkvsotlguvn.supabase.co/rest/v1/categories?select=)*" \
  -H "apikey: YOUR_SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY"
```

### Create a category

```http
POST /rest/v1/categories
apikey: YOUR_SUPABASE_ANON_KEY
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
Content-Type: application/json
Prefer: return=representation

{
  "name": "University"
}
```

### Get tasks with category names

```http
GET /rest/v1/tasks?select=*,categories(name)
apikey: YOUR_SUPABASE_ANON_KEY
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

### Get tasks from a selected category

```http
GET /rest/v1/tasks?category_id=eq.1
apikey: YOUR_SUPABASE_ANON_KEY
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

### Get incomplete tasks

```http
GET /rest/v1/tasks?completed=eq.false
apikey: YOUR_SUPABASE_ANON_KEY
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

### Update a task, including its category

```http
PATCH /rest/v1/tasks?id=eq.1
apikey: YOUR_SUPABASE_ANON_KEY
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
Content-Type: application/json
Prefer: return=representation

{
  "title": "Updated task",
  "description": "Updated description",
  "completed": false,
  "category_id": 2
}
```

## Team Collaboration

- `statistics.html` was prepared as the team statistics page and displays the implementer Student ID: `73500` (from the partner's PR; my `statistics.html` implementation uses Student ID `72786`).
- The statistics page calculates values dynamically from Supabase and includes a **Refresh Statistics** button.

## Collaboration Pull Requests

- **My Pull Request to partner's repository:** https://github.com/vistula-team-project-73500/vistula-task-manager-extended/pull/1
- **Partner's Pull Request to my repository:** https://github.com/72786-Rudzenia/vistula-task-manager-extended/pull/1

## Files

- `index.html` — main Task Manager application
- `app.js` — application logic and Supabase REST API calls
- `statistics.html` — dynamic statistics page
- `config.json` — public Supabase configuration
- `info.json` — application information
- `database.sql` — SQL schema and RLS policies
- `README.md` — project documentation
