import { defineConfig } from 'astro/config';

/**
 * The Jekyll site served its assets from /public/..., so the old public folder
 * now sits inside static/ to keep every asset URL the same.
 */
export default defineConfig({
  site: 'https://www.jamiesmithestates.com',
  publicDir: './static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
});
