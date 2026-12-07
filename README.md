# Jamie Smith Estates website

The source for www.jamiesmithestates.com. The site uses [Astro](https://astro.build) and the Skylith HTML template. GitHub Pages hosts it.

## Run the site on your computer

You need Node 22 or later.

1. Install the packages: `npm install`
2. Start the local server: `npm run dev`
3. Open http://localhost:4321

When you save a file, the page reloads.

## Build the site

Run `npm run build`. The command checks the code, then writes the site to `dist/`. To view the built site, run `npm run preview`.

## Publish the site

Push to `master`. The workflow in `.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages.

## Folders

| Folder | Contents |
|---|---|
| `src/content/projects/` | One Markdown file per project |
| `src/content/updates/` | One Markdown file per news post on the Updates page |
| `src/pages/` | The pages and their URLs |
| `src/layouts/`, `src/components/` | The shared page shell, header, footer and sidebar |
| `src/library/` | Helper functions for dates, URLs and content |
| `static/` | Files copied to the site as they are: CSS, scripts, images and `CNAME` |

## Change the content with Claude Code

The `update-site` skill in `.claude/skills/update-site/` adds and changes projects and update posts. Give Claude Code the text and the photos, for example "Mark Lucys Farm Barns as completed in May 2026 and use this photo as the banner". The skill crops the photos, writes the files, runs the build and opens a pull request.

The sections below describe the same work by hand.

## Prepare a photo

Run the image script to crop and resize a photo and save it with the right name. The script also reads iPhone HEIC photos.

```bash
npm run -s prepare-image -- --role banner --source ~/Photos/front.jpg --name Lucys-Farm-Barns
```

The roles are `banner`, `listing`, `gallery` (with `--number`) and `update`. The default crop keeps the centre of the photo. To keep another part, add `--focus top`, `bottom`, `left` or `right`. The script file describes all the options.

## Add a project

1. Create `src/content/projects/YYYY-MM-DD-name.md`. The date is the completion date, or the expected completion date. The name becomes the URL, for example `/projects/name/`.
2. Add this front matter, then write the description as HTML paragraphs:

   ```markdown
   ---
   title: Lucys Farm Barns
   seo_title: Lucys Farm Barns, Harpsden, Jamie Smith Estates
   completed: false
   images: 5
   address: Harpsden, Henley-on-Thames.
   ---
   ```

3. Add the images to `static/public/custom/images/projects/` with the image script. Each file name starts with the title, with each space changed to a hyphen:

   | File | Role | Size | Use |
   |---|---|---|---|
   | `Lucys-Farm-Barns-single.jpg` | `banner` | 1920 × 625 | Banner at the top of the project page |
   | `Lucys-Farm-Barns-listing.jpg` | `listing` | 766 × 975 | Tile on the Projects page |
   | `Lucys-Farm-Barns-1.jpg` to `-N.jpg` | `gallery` | 1080 × 730 | Gallery. N is the `images` value. |

If a required front matter field or an image is missing, the build fails and names the file.

## Add an update post

1. Create `src/content/updates/YYYY-MM-DD-Title.md`. The URL is `/YYYY/MM/DD/Title/`.
2. Add this front matter, then write the post as HTML paragraphs. The first paragraph shows on the Updates page.

   ```markdown
   ---
   title: Lucy's Farm Barns Update
   seo_title: Lucy's Farm Barns, Jamie Smith Estates
   project: lucys-farm-barns
   image: Lucys-Farm-Barns-Blog.jpg
   ---
   ```

3. Add the image to `static/public/custom/images/blog/` with the image script and `--role update`. The build fails if the image is missing, or if `project` does not match a project.
