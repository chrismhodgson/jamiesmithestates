import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

/**
 * Crops and resizes one photo for the site, and saves it with the file name the pages expect.
 *
 * Usage:
 *   node scripts/prepare-image.mjs --role banner --source ~/Photos/front.heic --name Lucys-Farm-Barns
 *   node scripts/prepare-image.mjs --role gallery --source ~/Photos/kitchen.jpg --name Lucys-Farm-Barns --number 3
 *   node scripts/prepare-image.mjs --role update --source ~/Photos/site.jpg --name Lucys-Farm-Barns-Blog-2
 *
 * Options:
 *   --role              banner, listing, gallery or update
 *   --source            the original photo (JPEG, PNG, WebP, TIFF or iPhone HEIC)
 *   --name              the project image name, for example Lucys-Farm-Barns.
 *                       For --role update, the full file name without ".jpg".
 *   --number            the gallery position, from 1. Only for --role gallery.
 *   --focus             the part of the photo to keep: centre (default), top, bottom,
 *                       left, right, attention (the busiest area) or entropy (the most detail)
 *   --output-directory  the images folder. Default: static/public/custom/images
 */

/**
 * The size and folder for each image role. The sizes keep the aspect ratios of the original
 * site images, at about 1.5 to 2 times the size, so they stay sharp on high-density screens.
 */
const roles = {
  banner: { width: 1920, height: 625, folder: 'projects', fileName: (name) => `${name}-single.jpg` },
  listing: { width: 766, height: 975, folder: 'projects', fileName: (name) => `${name}-listing.jpg` },
  gallery: { width: 1080, height: 730, folder: 'projects', fileName: (name, number) => `${name}-${number}.jpg` },
  update: { width: 1460, height: 950, folder: 'blog', fileName: (name) => `${name}.jpg` },
};

/**
 * The --focus values and the sharp crop position for each.
 */
const focusPositions = {
  attention: sharp.strategy.attention,
  entropy: sharp.strategy.entropy,
  centre: 'centre',
  top: 'top',
  bottom: 'bottom',
  left: 'left',
  right: 'right',
};

/**
 * Stops the script with a message and exit code 1.
 */
const fail = (message) => {
  console.error(`ERROR: ${message}`);
  process.exit(1);
};

/**
 * Converts an iPhone HEIC photo to a temporary JPEG with the macOS sips tool,
 * because the sharp package cannot read HEIC. Returns the path to read and a clean-up function.
 */
const toReadablePath = (sourcePath) => {
  if (!/\.(heic|heif)$/i.test(sourcePath)) {
    return { readablePath: sourcePath, cleanUp: () => {} };
  }
  const temporaryDirectory = mkdtempSync(path.join(tmpdir(), 'prepare-image-'));
  const readablePath = path.join(temporaryDirectory, 'converted.jpg');
  try {
    execFileSync('sips', ['-s', 'format', 'jpeg', sourcePath, '--out', readablePath], { stdio: 'ignore' });
  } catch {
    fail(`Could not convert ${sourcePath} from HEIC. The sips tool is only on macOS.`);
  }
  return { readablePath, cleanUp: () => rmSync(temporaryDirectory, { recursive: true, force: true }) };
};

const { values: options } = parseArgs({
  options: {
    role: { type: 'string' },
    source: { type: 'string' },
    name: { type: 'string' },
    number: { type: 'string' },
    focus: { type: 'string', default: 'centre' },
    'output-directory': { type: 'string', default: 'static/public/custom/images' },
  },
});

const role = roles[options.role];
if (!role) fail(`--role must be one of: ${Object.keys(roles).join(', ')}`);
if (!options.source) fail('--source is required');
if (!options.name || /[\s/]/.test(options.name)) fail('--name is required and must not contain spaces or slashes');
const galleryNumber = Number(options.number);
if (options.role === 'gallery' && !(Number.isInteger(galleryNumber) && galleryNumber >= 1)) {
  fail('--number must be a whole number from 1 for --role gallery');
}
if (!(options.focus in focusPositions)) fail(`--focus must be one of: ${Object.keys(focusPositions).join(', ')}`);
try {
  statSync(options.source);
} catch {
  fail(`Source photo not found: ${options.source}`);
}

const outputFolder = path.join(options['output-directory'], role.folder);
const outputPath = path.join(outputFolder, role.fileName(options.name, galleryNumber));
mkdirSync(outputFolder, { recursive: true });

const { readablePath, cleanUp } = toReadablePath(options.source);
try {
  // rotate() with no angle applies the camera's orientation tag, so phone photos stand the right way up.
  const image = sharp(readablePath).rotate();
  const { width: sourceWidth = 0, height: sourceHeight = 0, orientation = 1 } = await image.metadata();
  const [uprightWidth, uprightHeight] = orientation >= 5 ? [sourceHeight, sourceWidth] : [sourceWidth, sourceHeight];
  const scale = Math.max(role.width / uprightWidth, role.height / uprightHeight);

  await image
    .resize(role.width, role.height, { fit: 'cover', position: focusPositions[options.focus] })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(outputPath);

  const kilobytes = Math.round(statSync(outputPath).size / 1024);
  console.log(`Saved ${outputPath} (${role.width}x${role.height}, ${kilobytes} KB) from a ${uprightWidth}x${uprightHeight} photo`);
  if (scale > 1) {
    console.log(`WARNING: the photo is smaller than ${role.width}x${role.height}, so it was enlarged ${scale.toFixed(1)} times and can look soft. Use a larger photo if there is one.`);
  }
} finally {
  cleanUp();
}
