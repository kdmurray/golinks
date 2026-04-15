const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 80;
const LINKS_FILE = process.env.LINKS_FILE || '/data/links.json';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Helpers ---
function loadLinks() {
  try {
    if (!fs.existsSync(LINKS_FILE)) {
      const dir = path.dirname(LINKS_FILE);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(LINKS_FILE, JSON.stringify({}, null, 2));
    }
    return JSON.parse(fs.readFileSync(LINKS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveLinks(links) {
  const dir = path.dirname(LINKS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(LINKS_FILE, JSON.stringify(links, null, 2));
}

// --- API ---
app.get('/api/links', (req, res) => {
  res.json(loadLinks());
});

app.post('/api/links', (req, res) => {
  const { key, url } = req.body;
  if (!key || !url) return res.status(400).json({ error: 'key and url required' });
  const slug = key.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '-');
  const links = loadLinks();
  links[slug] = { url: url.trim(), created: new Date().toISOString(), hits: 0 };
  saveLinks(links);
  res.json({ slug, ...links[slug] });
});

app.put('/api/links/:key', (req, res) => {
  const { url } = req.body;
  const key = req.params.key;
  if (!url) return res.status(400).json({ error: 'url required' });
  const links = loadLinks();
  if (!links[key]) return res.status(404).json({ error: 'not found' });
  links[key].url = url.trim();
  saveLinks(links);
  res.json({ slug: key, ...links[key] });
});

app.delete('/api/links/:key', (req, res) => {
  const links = loadLinks();
  if (!links[req.params.key]) return res.status(404).json({ error: 'not found' });
  delete links[req.params.key];
  saveLinks(links);
  res.json({ ok: true });
});

// --- Redirect ---
// Catch-all: /plex, /sonarr, etc.
app.get('/:slug', (req, res, next) => {
  const slug = req.params.slug.toLowerCase();
  // Skip API and static routes
  if (slug === 'api' || slug === 'edit') return next();
  const links = loadLinks();
  if (links[slug]) {
    links[slug].hits = (links[slug].hits || 0) + 1;
    saveLinks(links);
    return res.redirect(links[slug].url);
  }
  // No match — send to admin UI with a hint
  res.redirect(`/?notfound=${encodeURIComponent(slug)}`);
});

app.listen(PORT, () => {
  console.log(`golinks running on port ${PORT}`);
  console.log(`Links stored at: ${LINKS_FILE}`);
});