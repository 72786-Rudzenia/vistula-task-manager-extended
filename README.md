# Vistula Task Manager Extended

- **Student ID:** 72786
- **Deployed Application:** 
- **Application Info JSON:** 
- **Statistics Page:** 

## Database Structure

The application uses PostgreSQL hosted on Supabase with two relational tables:

1. **`categories`**
   - `id` (`BIGINT`, Primary Key, auto-generated)
   - `name` (`TEXT`, Required, Unique)

2. **`tasks`**
   - `id` (`BIGINT`, Primary Key, auto-generated)
   - `title` (`TEXT`, Required)
   - `description` (`TEXT`, Optional)
   - `completed` (`BOOLEAN`, Default: `false`)
   - `category_id` (`BIGINT`, Foreign Key referencing `categories.id`)

### Relationship Between Tasks and Categories
There is a **one-to-many (1:N)** relationship between `categories` and `tasks`:
- One category can contain multiple tasks.
- Each task references a single category via `tasks.category_id -> categories.id`.

## Example Supabase REST API Requests

Base URL: `https://YOUR_PROJECT_ID.supabase.co/rest/v1`

- **Retrieve all categories:**
  `GET /categories?select=*`
- **Create a new category:**
  `POST /categories` with body `{"name": "University"}`
- **Retrieve tasks with category names:**
  `GET /tasks?select=*,categories(name)`
- **Filter tasks by category ID (e.g., ID 1):**
  `GET /tasks?select=*,categories(name)&category_id=eq.1`
- **Filter incomplete tasks:**
  `GET /tasks?select=*,categories(name)&completed=eq.false`
- **Update a task and its category (e.g., task ID 1):**
  `PATCH /tasks?id=eq.1` with body `{"title": "Updated title", "category_id": 2}`

## Team Collaboration (Pull Requests)

- **Pull Request in this repository (Statistics page by partner):** 
- **Pull Request in partner's repository (Statistics page by me):** 