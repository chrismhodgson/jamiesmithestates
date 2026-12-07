---
name: update-site
description: Add or change a project (a property development) or an update post (a news post) on the Jamie Smith Estates website, from text and photos the user supplies. Crops and resizes the photos, writes the Markdown, checks the build and opens a pull request. Use when the user asks to add a new property or project, mark a project as completed, change a project's text, dates or photos, replace an image, or add or edit a project update or news post.
---

# Update the Jamie Smith Estates site

This skill changes the content of www.jamiesmithestates.com. The site is an Astro site. A merge to `master` publishes it in about 2 minutes.

The skill does four jobs:

| Job | Example |
|---|---|
| Add a project | A new development, with its text and photos |
| Change a project | Mark Lucys Farm Barns as completed, or replace its banner photo |
| Add an update post | "Planning approved for Greys Road" |
| Change an update post | Fix the text or the photo of a post |

## Step 1: Get the inputs

Read the request and find out which job it is. Then make sure that you have the inputs below. Ask for all missing inputs in one message. Do not invent facts, dates, addresses or room counts.

For a new project:

1. The title, for example `Lucys Farm Barns`. Do not use an apostrophe. The title sets the image file names and the URL.
2. The address, for example `Harpsden, Henley-on-Thames.`
3. Completed or not. If it is completed, the month and year of completion. If not, the expected month and year.
4. The description text.
5. The photos. Ask which photo is the banner and which is the listing tile. If the user does not say, suggest one for each and show your choice in step 4.

For a new update post:

1. The project it is about.
2. The post date. Default: today.
3. The text and one photo.

For a change: the project or post, and what changes.

## Step 2: Start a branch

Run these commands from the repository root:

```bash
git checkout master
git pull
git checkout -b content/<short-name>
```

Use a short name that says what changes, for example `content/lucys-farm-barns-completed`.

## Step 3: Write the content

Read one existing file of the same type before you write, and match its style. The site text uses British spelling. Write the body as HTML paragraphs (`<p>...</p>`). For an update post, the first paragraph shows on the Updates page, so make it a full summary.

### Projects

A project is one file: `src/content/projects/YYYY-MM-DD-slug.md`.

- The date is the completion date, or the expected completion date. Use the first day of the month, for example `2026-03-01`.
- The slug is the URL: `/projects/slug/`. Use lowercase words and hyphens, for example `lucys-farm-barns`.
- The site shows "Completed 2026" for a completed project, and "Due for completion March 2026" for one that is not.

```markdown
---
title: Lucys Farm Barns
seo_title: Lucys Farm Barns, Harpsden, Jamie Smith Estates
completed: false
images: 5
address: Harpsden, Henley-on-Thames.
---

<p>Description paragraph.</p>
```

| Field | Rule |
|---|---|
| `title` | Required. No apostrophes. |
| `seo_title` | The browser title. Use `<Title>, <Place>, Jamie Smith Estates`. |
| `completed` | `true` or `false`. |
| `images` | The number of gallery photos. Leave it out if there are none. |
| `address` | Required. |
| `sold_status` | Optional. For example `All plots sold`. |

To mark a project as completed:

1. Set `completed: true`.
2. Rename the file to the real completion date with `git mv`, for example `2026-03-01-lucys-farm-barns.md` to `2026-05-01-lucys-farm-barns.md`. The slug does not change, so the URL does not change.
3. Remove text that says the project is not complete, for example "Expected completion in March 2026."
4. Offer to add an update post that announces the completion.

If the title changes, the image names change too. Rename every image of the project with `git mv`.

### Update posts

An update post is one file: `src/content/updates/YYYY-MM-DD-Title-Words.md`. The URL is `/YYYY/MM/DD/Title-Words/`. Do not rename an existing post, because that changes its URL.

```markdown
---
title: Lucy's Farm Barns Completed
seo_title: Lucy's Farm Barns Completed, Jamie Smith Estates
project: lucys-farm-barns
image: Lucys-Farm-Barns-Blog-2.jpg
---

<p>Summary paragraph.</p>
```

- `project` is the slug of a project. The build fails if no project has that slug.
- `image` is a file in `static/public/custom/images/blog/`. Give each post its own image name. Do not reuse the name of another post's image.

## Step 4: Prepare the photos

Run the image script once for each photo. It crops and resizes the photo, turns it the right way up, removes the camera data (including GPS location), and saves it with the name the site needs. It also reads iPhone HEIC photos.

```bash
npm run -s prepare-image -- --role <role> --source <photo path> --name <name> [--number <n>] [--focus <focus>]
```

| Role | Size | Saved as | Use |
|---|---|---|---|
| `banner` | 1920 × 625 | `projects/<Name>-single.jpg` | Wide banner at the top of the project page |
| `listing` | 766 × 975 | `projects/<Name>-listing.jpg` | Portrait tile on the Projects page |
| `gallery` | 1080 × 730 | `projects/<Name>-<n>.jpg` | Gallery photo number n, from 1 |
| `update` | 1460 × 950 | `blog/<name>.jpg` | Photo of an update post |

`<Name>` is the project title with each space changed to a hyphen, for example `Lucys-Farm-Barns`. For `update`, `--name` is the full file name without `.jpg`.

To replace a photo, run the script with the same role, name and number. The script overwrites the old file.

Rules for the gallery:

- Number the photos 1, 2, 3 and so on, with no gaps. Set `images` in the project file to the number of photos.
- To remove a photo, delete it with `git rm`, rename the photos after it to close the gap, and lower `images` by one.

Check every crop:

1. Open each saved image with the Read tool and look at it.
2. If the crop cuts off the house, the front door or the roofline, run the script again with a different `--focus`. The options are `centre` (default), `top`, `bottom`, `left`, `right`, `attention` (the busiest area) and `entropy` (the most detail).
3. If the script prints `WARNING: the photo is smaller`, tell the user that the photo will look soft, and ask for a larger one.

The banner and the portrait tile need the most care, because their shapes differ most from a normal photo.

## Step 5: Check the build

```bash
npm run build
```

The build checks the front matter of every file. It also makes sure that each project has its banner, listing tile and gallery photos, and that each update post links to a real project and has its image. If the build fails, read the message, fix the cause, and run it again.

Then show the user the result. List the files you changed, and show the cropped photos. To look at the pages, the user can run `npm run dev` and open http://localhost:4321.

## Step 6: Commit and open a pull request

1. Commit with a one-line message in the imperative, for example `Mark Lucys Farm Barns as completed`.
2. Ask the user before you push. Pushing makes the change visible on GitHub.
3. Push the branch and open a pull request into `master` with `gh pr create`. In the description, list what changed and the page URLs to check.
4. Tell the user that merging the pull request publishes the change in about 2 minutes.

Do not push to `master` directly, and do not merge the pull request yourself.

## Things to know

- The home page shows the 3 newest update posts. The Updates page shows the 10 newest.
- The Projects page shows all projects, newest first.
- The sidebar on the update pages lists up to 5 current and 5 completed projects.
- The images that are not project or post photos (the home page slider, the About page) are in `static/public/custom/images/home/` and `static/public/custom/images/about/`. This skill does not change them.
