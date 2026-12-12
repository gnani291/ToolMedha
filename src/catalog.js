import reference from '../qa/reference-catalog.json' with { type: 'json' };
import { communityCatalog } from './community-catalog.js';

export const categories = {
  images: ['Images', 'Edit, convert and optimize images.', '#6883ff'],
  pdf: ['PDF', 'Merge, split, organize, sign and convert documents.', '#ff7465'],
  data: ['Data', 'Explore, clean and convert CSV and JSON.', '#b5f244'],
  developer: ['Developer', 'Formatters, encoders and generators for code.', '#beacff'],
  text: ['Text', 'Write, clean, count and transform text.', '#ffd84d'],
  design: ['Design', 'Work with color, typography, SVG and CSS.', '#ff94cc'],
  files: ['Files', 'Inspect, rename, compare and archive files.', '#5ce2a4'],
  utilities: ['Utilities', 'Convert units, calculate values and generate codes.', '#ffac62'],
  business: ['Business', 'Create documents and run business calculations.', '#f6bc83'],
  social: ['Social', 'Format copy and images for social platforms.', '#efaddd'],
  security: ['Security', 'Generate passwords, hash files and encrypt data.', '#71dbce'],
  media: ['Media', 'Work with audio and video directly in your browser.', '#93d6ff'],
};

export const quickActions = [
  'photo-editor', 'image-compress', 'image-convert', 'pdf-merge', 'pdf-split',
  'pdf-compress', 'csv-studio', 'json-formatter', 'password-generator',
  'unit-converter', 'zip-create', 'word-counter',
];

const bySlug = new Map();
const descriptions = {
  'json-flatten': 'Flatten nested JSON into dot-path keys or JSON Pointers.',
  'json-unflatten': 'Rebuild nested JSON from dot-path keys or JSON Pointers.',
  'unicode-inspector': 'Inspect code points, UTF-8 bytes, UTF-16 code units and character types.',
  'pdf-delete-blank': 'Find blank pages automatically, or remove pages you list',
  'pdf-compress': 'Reduce PDF size, or set a target like “under 200 KB”',
  'image-convert': 'Change pictures between JPG, PNG, WebP, AVIF and other formats, singly or in bulk',
  'pdf-to-images': 'Save each PDF page as a PNG, JPEG, WebP, BMP or TIFF picture at the DPI you pick',
  'image-effects': 'Over twenty looks in one place: black and white, sepia, sketch, halftone, blur and more',
};

// Single-purpose variants of a broader tool. Their pages still work and search still
// finds them, but browsing shows the broader tool so people are not choosing between
// near-identical cards. Each maps to the tool that covers it.
export const mergedInto = {
  'jpg-to-png': 'image-convert', 'png-to-jpg': 'image-convert', 'jpg-to-webp': 'image-convert',
  'png-to-webp': 'image-convert', 'webp-to-jpg': 'image-convert', 'webp-to-png': 'image-convert',
  'avif-to-jpg': 'image-convert', 'avif-to-png': 'image-convert', 'bmp-to-png': 'image-convert',
  'gif-to-png': 'image-convert', 'batch-convert': 'batch-images', 'batch-resize': 'batch-images',
  'batch-compress': 'batch-images',
  'image-optimizer': 'image-compress', 'image-flip': 'image-rotate',
  'grayscale-image': 'image-effects', 'sepia-filter': 'image-effects', 'invert-image': 'image-effects',
  'posterize-image': 'image-effects', 'threshold-image': 'image-effects', 'emboss-image': 'image-effects',
  'edge-detection': 'image-effects', 'photo-to-sketch': 'image-effects', 'halftone-generator': 'image-effects',
  'pixel-art-maker': 'image-effects', 'colorize-image': 'image-effects', 'vignette-effect': 'image-effects',
  'film-grain': 'image-effects', 'blur-image': 'image-effects', 'sharpen-image': 'image-effects',
  'solarize-image': 'image-effects', 'hue-shift': 'image-effects', 'duotone-generator': 'image-effects',
  'pdf-to-jpg': 'pdf-to-images', 'pdf-to-png': 'pdf-to-images', 'pdf-to-webp': 'pdf-to-images',
  'pdf-to-bmp': 'pdf-to-images', 'pdf-to-tiff': 'pdf-to-images',
  'pdf-organizer': 'pdf-studio', 'pdf-reorder': 'pdf-studio', 'pdf-reverse': 'pdf-studio',
  'pdf-duplicate': 'pdf-studio', 'pdf-extract-odd-even': 'pdf-split',
  'pdf-add-date': 'pdf-header-footer', 'pdf-page-numbers': 'pdf-header-footer',
  'pdf-page-counter': 'pdf-structure', 'pdf-version': 'pdf-structure',
  'pdf-fonts': 'pdf-structure', 'pdf-color-space': 'pdf-structure',
  'screenshot-stitch-horizontal': 'image-combine', 'screenshot-stitch-vertical': 'image-combine',
  'remove-white-background': 'remove-background',
};
export const byCategory = Object.fromEntries(Object.entries(reference).map(([category, items]) =>
  [category, [...items, ...(communityCatalog[category] ?? [])].map(item =>
    descriptions[item.slug] ? { ...item, description: descriptions[item.slug] } : item)],
));
for (const items of Object.values(byCategory)) {
  for (const item of items) bySlug.set(item.slug, item);
}

export const toolsBySlug = Object.fromEntries(bySlug);
export const allTools = [...bySlug.values()];
// What browsing shows: one card per job. Search and direct links still use allTools.
for (const [slug, target] of Object.entries(mergedInto)) {
  if (!bySlug.has(slug) || !bySlug.has(target)) delete mergedInto[slug];
}
export const browseByCategory = Object.fromEntries(Object.entries(byCategory).map(([category, items]) =>
  [category, items.filter(item => !mergedInto[item.slug])]));
export const toolUrl = slug => `/tools/${slug}/`;

export function suggestions(file) {
  const name = file.name.toLowerCase();
  if (/\.(glb|obj|stl)$/.test(name)) return ['3d-model-viewer', 'file-inspector'];
  if (/\.hei[cf]s?$/.test(name) || /^image\/hei[cf]/.test(file.type)) return ['heic-converter', 'image-ocr', 'image-resize'];
  if (/\.tiff?$/.test(name)) return ['tiff-converter', 'image-convert', 'image-ocr'];
  if (/\.(qoi|jxl)$/.test(name)) return ['image-convert', 'image-resize', 'image-ocr'];
  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|avif|svg|bmp|ico)$/.test(name)) {
    return ['photo-editor', 'image-compress', 'image-resize-cm', 'passport-photo-sheet', 'scan-enhance', 'image-convert'];
  }
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    return ['pdf-viewer', 'pdf-editor', 'pdf-merge', 'pdf-split', 'pdf-compress'];
  }
  if (/\.(jsonl|ndjson)$/.test(name)) return ['jsonl-to-json', 'jsonl-to-csv', 'json-formatter'];
  if (/\.json$/.test(name) || file.type === 'application/json') {
    return ['json-formatter', 'json-validator', 'json-to-csv'];
  }
  if (/\.toml$/.test(name)) return ['toml-validator', 'toml-formatter', 'toml-to-json'];
  if (/\.(csv|tsv)$/.test(name)) return ['csv-studio', 'csv-cleaner', 'csv-to-json'];
  if (file.type.startsWith('audio/') || /\.(wav|mp3|ogg|flac|m4a)$/.test(name)) {
    return ['audio-trimmer', 'audio-converter', 'audio-waveform', 'file-inspector'];
  }
  if (file.type.startsWith('video/') || /\.(mp4|webm|mov)$/.test(name)) {
    return ['video-trimmer', 'video-to-gif', 'video-frames', 'file-inspector'];
  }
  if (name.endsWith('.zip')) return ['zip-browser', 'zip-tool', 'file-inspector'];
  if (/\.(tex|latex)$/.test(name)) return ['latex-editor', 'word-counter', 'text-cleaner'];
  if (/\.(txt|md|log)$/.test(name)) return ['word-counter', 'markdown-editor', 'text-cleaner'];
  return ['file-inspector', 'file-hash', 'zip-create', 'base64'];
}
