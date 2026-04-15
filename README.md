# golinks — self-hosted go/ redirect service

Type `go/plex` in your browser, land on Plex. That's it.

## Files

```
golinks/
├── server.js          # Express server — redirects + REST API
├── public/index.html  # Admin UI
├── package.json
├── Dockerfile
├── docker-compose.yml
└── data/
    └── links.json     # Your links live here (auto-created)
```

## Unraid setup

### 1. Build and push the image (on your PC)

```bash
docker build -t golinks .
docker tag golinks your-dockerhub-username/golinks:latest
docker push your-dockerhub-username/golinks:latest
```

Or just copy the folder to your Unraid server and build there:

```bash
# On Unraid (via SSH)
cd /mnt/user/appdata/golinks
docker build -t golinks .
```

### 2. Add via Unraid Docker UI

In Unraid → Docker → Add Container:

| Field | Value |
|---|---|
| Name | golinks |
| Repository | golinks (or your pushed image) |
| Network Type | Bridge |
| Port | Host: `80` → Container: `80` |
| Volume | Host: `/mnt/user/appdata/golinks/data` → Container: `/data` |

### 3. DNS — point `go` at your Unraid IP

**AdGuard Home** (recommended — install from Community Apps):
- Settings → DNS rewrites
- Add: Domain `go` → IP `192.168.x.x` (your Unraid IP)

**Pi-hole:**
- Local DNS → DNS Records
- Add: `go` → `192.168.x.x`

**pfSense / OPNsense:**
- Services → DNS Resolver → Host Overrides
- Host: `go`, Domain: (blank), IP: your Unraid IP

**Your router's DHCP must use AdGuard/Pi-hole as the DNS server** for this to work on all devices.

### 4. Use it

- Open `http://go` in your browser → admin UI
- Add a link: slug `plex`, URL `http://192.168.1.100:32400`
- Type `go/plex` in your browser → redirected instantly

## How it works

1. Browser types `go/plex`
2. DNS resolves `go` → your Unraid IP
3. Request hits the golinks container on port 80
4. Server looks up `plex` in `links.json`, returns HTTP 301
5. Browser follows redirect to full URL

## API

```
GET    /api/links           list all links
POST   /api/links           { key, url } → create
PUT    /api/links/:key      { url } → update
DELETE /api/links/:key      delete
```

## Environment variables

| Var | Default | Description |
|---|---|---|
| PORT | 80 | Port to listen on |
| LINKS_FILE | /data/links.json | Path to links storage |

## Running locally (for testing)

```bash
npm install
node server.js
# Visit http://localhost:80
```

Or with Docker Compose:

```bash
docker compose up
```