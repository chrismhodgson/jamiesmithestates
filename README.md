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

3. Add the images to `static/public/custom/images/projects/`. Each file name starts with the title, with each space changed to a hyphen:

   | File | Size | Use |
   |---|---|---|
   | `Lucys-Farm-Barns-single.jpg` | 1440 × 469 | Banner at the top of the project page |
   | `Lucys-Farm-Barns-listing.jpg` | 511 × 650 | Tile on the Projects page |
   | `Lucys-Farm-Barns-1.jpg` to `-N.jpg` | 540 × 365 | Gallery. N is the `images` value. |

If a required front matter field is missing, the build fails and names the file.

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

3. Add the image (730 × 475) to `static/public/custom/images/blog/`.
