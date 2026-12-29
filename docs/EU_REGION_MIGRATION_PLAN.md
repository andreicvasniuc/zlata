# EU Region Migration Plan: Zlata (zlata-weddingfashion.com)

_Created: 2026-12-29._

**Goal:** serve the site from Europe, where most visitors are, by moving both the Heroku app and the MongoDB database from the US to the EU.

**Approach:** same pattern as [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md). Build a **new Heroku app `zlata` in region `eu`** and a **new Atlas M0 cluster in AWS eu-west-1 (Ireland)**. Rehearse on a copy of the data, then copy the data again during a short admin-edit freeze and **move the domain**. The public site stays up throughout. The old app and the old cluster are deleted once the domain points to the new app.

**Execution:** Copilot runs the steps. Every step marked ⏸ waits for your confirmation. Steps marked 👤 are yours: Atlas UI, DNS provider, admin freeze.

## 1. Why both the app and the database must move

Measured from your machine (TCP connect, best of 4):

| Target | Latency |
|---|---|
| Current Atlas cluster nodes | ~110–115 ms (same as AWS `us-east-1`: 112 ms) |
| AWS `eu-central-1` / `eu-west-1` | 39 / 54 ms |
| Current app (`*.herokuapp.com`, region `us`) | 131 ms; home page TTFB 0.78 s |

The Heroku `us` region and the Atlas cluster are both in US East, so today the app↔DB hops are short. **If only the app moved to the EU, every DB query would cross the Atlantic, and pages would be slower than today.** Heroku `eu` runs in AWS eu-west-1 (Ireland), so the new Atlas cluster goes in the same AWS region.

Neither region can be changed in place, for the Heroku Common Runtime or for an Atlas M0. Hence new resources plus a cutover.

### Atlas region: Ireland, not the one closest to Ukraine

Visitors only talk to the Heroku app. Only the app talks to the database, often several queries per request, one after another. So the database belongs **next to the app**, wherever the visitors are. The Heroku Common Runtime offers only `eu` = AWS **eu-west-1 (Ireland)** (`heroku regions --json`). Frankfurt, Stockholm and other locations are available only with Private Spaces (Enterprise).

| Atlas free-tier region | You → region (measured, TCP best of 5) | App (Ireland) → DB per round trip (typical AWS inter-region) |
|---|---|---|
| **Ireland `eu-west-1`** | 55 ms | **~1 ms (same region)** |
| Paris `eu-west-3` | 46 ms | ~18 ms |
| Frankfurt `eu-central-1` | 38 ms | ~25 ms |
| Stockholm `eu-north-1` | 47 ms | ~30–40 ms |
| _US East today (app + DB)_ | _113 ms_ | _~1 ms_ |

Frankfurt is the closest to Ukraine, but a DB there would add ~25 ms to **every** query from the Ireland app, multiplied by the queries per request. The visitor → app hop is the same (Ireland, ~55 ms vs ~113 ms today) whichever Atlas region is chosen. **Choose Ireland.**

## 2. Current state (verified 2026-12-29)

| Item | Value |
|---|---|
| Heroku app | `zlata-weddingfashion`, region **us**, stack heroku-26, `heroku/ruby` buildpack, 1 × **Basic** web dyno (`bundle exec puma -C config/puma.rb`), no add-ons, no pipeline |
| Release | v17 = `fcb059f` (= `develop` HEAD) |
| Heroku URL | `zlata-weddingfashion-56c164bff9bd.herokuapp.com` |
| Domain / TLS | `zlata-weddingfashion.com` (apex only, no `www`), `ALIAS/ANAME` → `solid-jalapeno-ei6w51hsssom497e35nmbu0m.herokudns.com`, ACM cert `deinocheirus-37491` (expires 2027-02-26) |
| DNS | Authoritative DNS on NS1 (`dns1.p05.nsone.net`), apex record **TTL 3600 s** |
| Config vars | `DB_URI`, `SECRET_KEY_BASE`, `gmail_username`, `gmail_password`, `to_email`, `RAILS_ENV`, `RACK_ENV`, `LANG` |
| Database | MongoDB Atlas **M0**, SRV URI, DB name `heroku_…`, US East, < 1 MB |
| Images | Stored as **external URLs** in Mongo (`ImageConcern#url`), not on the dyno, so there are no files to move |
| DB writes | Only the admin writes. The public site only sends the contact email (`send_form`) and issues tokens (`/user_token`) |
| Git remotes | `heroku-new` → `zlata-weddingfashion` (leftover from the Rails 8 cutover), `origin` → GitHub |

## 3. Decisions

| Topic | Decision |
|---|---|
| Scope | Move the app **and** the database to the EU |
| New Heroku app | **`zlata`**, region `eu`, stack heroku-26, Basic dyno. Permanent name: `zlata-weddingfashion` is retired afterwards |
| New Atlas cluster | **Free M0** in a **new Atlas project** (one M0 per project), **AWS eu-west-1 (Ireland)** |
| DB name | Keep the same `heroku_…` name: restore 1:1, with no `--nsFrom/--nsTo` rename |
| Downtime | Short **admin-edit freeze** during the final data copy; the public site stays up |
| CDN | Not part of this migration |
| Old resources | Delete the old app and the old Atlas cluster **once the domain points to the new app** and the smoke checks pass. The final dump archives stay as the last-resort backup |
| Who runs it | Copilot, with your confirmation at every ⏸ step |

## 4. Costs

| Item | Cost |
|---|---|
| Both apps during migration | + ~$0.01/hour for the extra Basic dyno (a few cents to ~$1) |
| After cleanup | Unchanged: 1 × Basic = **$7/month**, Atlas M0 free |

## 5. Prerequisites

- [ ] 👤 **Lower the DNS TTL** of the apex record from 3600 s to **300 s** (or 60 s) at least **1 hour before** the cutover; a day earlier is better.
- [ ] 👤 Atlas account access (to create a project and cluster).
- [ ] 👤 DNS provider login for `zlata-weddingfashion.com` (NS1-hosted).
- [ ] Heroku CLI logged in as `andrei.a.cvasniuc@gmail.com` (already the case).
- [ ] Docker running locally (for `mongo:8.0.34` dump/restore and the snapshot script).
- [ ] Dump folder outside the repo: `C:\Zlata\_dumps` (dumps contain the admin email and password hash).
- [ ] App name `zlata` available. `heroku apps:info -a zlata` says "Couldn't find that app", so it's expected to be free. Step 6.2 confirms it.

**Secrets rule:** never print `DB_URI`, `SECRET_KEY_BASE` or the Gmail values in a terminal, document or chat. URIs move through environment variables (`$env:… = heroku config:get …`) and are cleared afterwards, as in [README.md](README.md#data).

## 5a. Data comparison (how "identical" is proven)

Two independent checks: one at the database level and one at the API level.

| Check | Compares | Catches |
|---|---|---|
| **DB fingerprint** | Per collection: document count, a SHA-256 over every document (canonical Extended JSON, sorted by `_id`) and the index keys | Missing or extra documents, **any changed field value or type**, missing indexes. Covers every collection, including the admin user, which the API never shows |
| **API snapshot** ([script/api_snapshot.rb](script/api_snapshot.rb)) | Every public endpoint in all locales, and with admin credentials every admin read endpoint (list, show, search) | Differences in what the app actually returns, including unpublished items visible only in the admin |

The **gates** where both must be identical are 6.4/6.5 (rehearsal) and Phase B steps 4a/4b (final copy, **before** anything changes for users). After the cutover, step 11a compares the live site with the pre-cutover state.

### DB fingerprint script
Save once as `C:\Zlata\_dumps\db_fingerprint.js`. It lives outside the repo and holds no secrets. It prints only counts, hashes and index keys, never document contents.
```js
const crypto = require('crypto');
const out = {};
for (const name of db.getCollectionNames().filter((n) => !n.startsWith('system.')).sort()) {
  const coll = db.getCollection(name);
  const hash = crypto.createHash('sha256');
  let count = 0;
  coll.find().sort({ _id: 1 }).forEach((doc) => {
    hash.update(EJSON.stringify(doc, { relaxed: false }) + '\n');
    count++;
  });
  const indexes = coll.getIndexes().map((i) => JSON.stringify(i.key) + (i.unique ? ' unique' : '')).sort();
  out[name] = { count, sha256: hash.digest('hex'), indexes };
}
print(JSON.stringify(out, null, 2));
```
Run it against the database of a given app. The URI goes only through an env var and is cleared afterwards. `mongosh` ships in the `mongo:8.0.34` image. `readWrite` includes the read rights needed.
```powershell
function Get-DbFingerprint([string]$App, [string]$Out) {
  $env:MURI = heroku config:get DB_URI -a $App
  docker run --rm -e MURI -v C:\Zlata\_dumps:/dump mongo:8.0.34 sh -c 'mongosh "$MURI" --quiet --file /dump/db_fingerprint.js' | Set-Content $Out
  $env:MURI = $null
}
function Compare-DbFingerprint([string]$A, [string]$B) {
  $a = Get-Content $A; $b = Get-Content $B
  if (-not $a -or -not $b) { throw 'Empty fingerprint: check the mongosh output.' }
  $diff = Compare-Object $a $b
  if ($diff) { $diff; throw 'DB fingerprints differ.' } else { 'DB fingerprints IDENTICAL' }
}
```
Identical documents produce identical hashes because `mongodump`/`mongorestore` keep field order and BSON types. If the script is ever refused on Atlas M0, the fallback is to restore both dumps into the local Docker Mongo and fingerprint them there.

### API snapshot with admin endpoints
The admin endpoints need `ADMIN_EMAIL`/`ADMIN_PASSWORD`, which must not go into chat. So 👤 runs these in **your own** terminal. The snapshot only sends GETs, a login and searches, so it writes nothing and is safe during the admin freeze.
```powershell
$env:ADMIN_EMAIL = Read-Host 'Admin email'
$env:ADMIN_PASSWORD = [Net.NetworkCredential]::new('', (Read-Host 'Admin password' -AsSecureString)).Password
docker compose run --rm -e ADMIN_EMAIL -e ADMIN_PASSWORD web ruby script/api_snapshot.rb snapshot <url> tmp/snapshots/<name>
$env:ADMIN_EMAIL = $null; $env:ADMIN_PASSWORD = $null
```
`compare` exits with code 1 and lists every `differs:` / `only in:` file if anything is different. The expected result is `N identical, 0 different, 0 unmatched`.

## 5b. Performance comparison (before / after)

All measurements run **from your machine in Ukraine**, which represents the audience, on the same network. Turn off any VPN, and measure at a similar time of day each time. Results go to `C:\Zlata\_perf` (outside the repo, no secrets).

### What is measured

| Layer | Tool | Metrics |
|---|---|---|
| Network + app, per request | `measure-perf.ps1` (curl) | Per URL, **cold** (new connection: DNS + TCP + TLS + request) and **warm** (reused connection). TTFB and total time, median (p50) and p90 over 20 runs, HTTP status, bytes |
| Server only | Heroku router logs | `service=` ms per path (time inside the dyno, including DB queries), p50/p90 |
| Real page load | Lighthouse 13 (desktop, **`--throttling-method=provided`**, meaning the real network with no simulated latency) | TTFB, FCP, LCP, Speed Index, score: median of 5 runs |

URL set: home (`/`, `/ua`), `/collections`, a collection page (`/evening-dresses`), a product page (`/evening-dresses/ed-03`), the API calls the pages make (`/api/sliders/home`, `/api/products/top_list`, `/api/collections/dresses`, `/api/collections/evening-dresses`, `/api/social_networkings/list`), the app JS bundle (read from the home page) and `/sitemap.xml`.

### Baseline numbers and expectations (trial run 2026-12-29, US app + US DB, 3 runs)

| | Today (p50) |
|---|---|
| Warm TTFB, HTML/API | ~145–340 ms (most ~200 ms) |
| Cold TTFB, HTML/API | ~500–650 ms |
| Router `service` time | 2–27 ms (sitemap 64 ms) |
| Lighthouse (desktop, 1 run) | score 31, TTFB 254 ms, FCP 5.1 s, LCP 7.5 s |

- **Almost all request time is network distance.** The server spends only 2–27 ms, and a round trip to the US is ~113 ms vs ~55 ms to Ireland. Expect warm requests to be **~50–70 ms faster** and cold ones **~150–250 ms faster** (several round trips each).
- **Page load (LCP) is dominated by images that this move does not touch.** The home page loads **26 images, ~12 MB, from `i.ibb.co`** (ImgBB). Single images are up to 1.3 MB, and the last one finishes at ~12 s. Expect FCP/LCP to improve somewhat (the HTML, API and JS chain is faster), not dramatically. Optimizing the images (size, format, `srcset`, lazy loading, own CDN) is a separate follow-up and **out of scope** here.

### Pass criteria

Each comparison is between two measurements taken in the **same session**, so network conditions are equal.

| # | Criterion |
|---|---|
| P1 | No non-200 responses. For the same host, bytes per URL are identical: same data, same build. The HTML shell embeds the host in canonical/OG tags, so the herokuapp URL and the domain differ slightly there |
| P2 | **Warm TTFB p50** (HTML and API): EU at least **40 ms lower** than US |
| P3 | **Cold TTFB p50** (HTML and API): EU at least **100 ms lower** than US |
| P4 | Router **`service` p50** per API path: EU **no more than 10 ms worse** than US. It should be about the same, because the DB is next to the app in both setups |
| P5 | Lighthouse median: TTFB lower; FCP and LCP **not worse** |

**At the rehearsal (6.5), P1–P5 are a go/no-go gate.** If the EU app isn't clearly faster, the cutover is pointless: stop and investigate.

### Checkpoints

| # | When | Label(s) | Compares |
|---|---|---|---|
| M0 | **6.0**: before any change | `baseline-us` | Reference for everything |
| M1 | **6.5**: rehearsal; the US domain and the EU herokuapp URL are measured **back to back** | `rehearsal-us`, `rehearsal-eu` | Gate: P1–P5 |
| M2 | **Phase B step 11c**: after the cutover | `after-eu` (domain) | Against `baseline-us`: P1–P5 |
| M3 | Optional, ~7 days later | `day7-eu` | Stability: within ±10 % of `after-eu` |

Don't measure during Phase B steps 5–10. During that window the old app runs against the EU DB across the Atlantic, so its numbers are meaningless.

### Scripts
Save as `C:\Zlata\_perf\measure-perf.ps1` (tested 2026-12-29):
```powershell
param(
  [Parameter(Mandatory)][string]$BaseUrl,
  [Parameter(Mandatory)][string]$Label,
  [int]$Runs = 20,
  [string]$OutDir = 'C:\Zlata\_perf'
)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force $OutDir | Out-Null
$BaseUrl = $BaseUrl.TrimEnd('/')

$html = curl.exe -s --compressed "$BaseUrl/"
$js = [regex]::Match($html, 'src="(/build/assets/app-[^"]+\.js)"').Groups[1].Value
if (-not $js) { throw 'App bundle not found in the home page HTML.' }

$paths = [ordered]@{
  'html home'         = '/'
  'html home ua'      = '/ua'
  'html collections'  = '/collections'
  'html collection'   = '/evening-dresses'
  'html product'      = '/evening-dresses/ed-03'
  'api sliders'       = '/api/sliders/home'
  'api top products'  = '/api/products/top_list'
  'api dresses'       = '/api/collections/dresses'
  'api collection'    = '/api/collections/evening-dresses'
  'api social'        = '/api/social_networkings/list'
  'asset app.js'      = $js
  'sitemap'           = '/sitemap.xml'
}

# Each curl call requests the URL twice on one connection: line 1 = cold (DNS+TCP+TLS+request), line 2 = warm (reused connection).
$fmt = '%{http_code} %{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total} %{size_download}\n'
$rows = foreach ($run in 1..$Runs) {
  foreach ($name in $paths.Keys) {
    $url = $BaseUrl + $paths[$name]
    $lines = curl.exe -s --compressed -o NUL -o NUL -w $fmt $url $url
    $kind = 'cold'
    foreach ($line in $lines) {
      $c, $dns, $tcp, $tls, $ttfb, $total, $bytes = $line -split ' '
      [pscustomobject]@{
        label = $Label; run = $run; name = $name; kind = $kind; code = [int]$c
        dns_ms = [math]::Round([double]$dns * 1000); connect_ms = [math]::Round([double]$tcp * 1000)
        tls_ms = [math]::Round([double]$tls * 1000); ttfb_ms = [math]::Round([double]$ttfb * 1000)
        total_ms = [math]::Round([double]$total * 1000); bytes = [int]$bytes
      }
      $kind = 'warm'
    }
  }
}
$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
$raw = Join-Path $OutDir "perf-$Label-$stamp.csv"
$rows | Export-Csv $raw -NoTypeInformation

function Pct($values, [double]$p) { $s = @($values | Sort-Object); $s[[math]::Min($s.Count - 1, [math]::Floor($p * ($s.Count - 1) + 0.5))] }
$summary = $rows | Group-Object name, kind | ForEach-Object {
  $g = $_.Group
  [pscustomobject]@{
    label = $Label; name = $g[0].name; kind = $g[0].kind; n = $g.Count
    non200 = @($g | Where-Object code -ne 200).Count; bytes = Pct $g.bytes 0.5
    ttfb_p50 = Pct $g.ttfb_ms 0.5; ttfb_p90 = Pct $g.ttfb_ms 0.9
    total_p50 = Pct $g.total_ms 0.5; total_p90 = Pct $g.total_ms 0.9
  }
}
$summary | Export-Csv (Join-Path $OutDir "perf-$Label-$stamp.summary.csv") -NoTypeInformation
$summary | Format-Table -AutoSize
"raw: $raw"
```
Router `service` times: run **right after** `measure-perf.ps1`, so the last 1500 router lines contain its requests. Lighthouse: Chrome is installed, and `npx` fetches Lighthouse (pin the same version, 13.9.1, for every checkpoint). Both functions write CSVs next to the curl results:
```powershell
function Pct($v, [double]$p) { $s = @($v | Sort-Object); $s[[math]::Min($s.Count - 1, [math]::Floor($p * ($s.Count - 1) + 0.5))] }

function Get-RouterServiceTimes([string]$App, [string]$Label) {
  $recs = foreach ($l in (heroku logs -a $App -n 1500 --dyno router)) {
    if ($l -match 'method=GET path="([^"]+)".*service=(\d+)ms status=200') { [pscustomobject]@{ path = ($Matches[1] -split '\?')[0]; ms = [int]$Matches[2] } }
  }
  $recs | Group-Object path | Where-Object Count -ge 5 | ForEach-Object {
    [pscustomobject]@{ label = $Label; path = $_.Name; n = $_.Count; service_p50 = Pct $_.Group.ms 0.5; service_p90 = Pct $_.Group.ms 0.9 }
  } | Tee-Object -Variable out | Format-Table -AutoSize
  $out | Export-Csv "C:\Zlata\_perf\router-$Label-$(Get-Date -Format yyyyMMdd-HHmm).csv" -NoTypeInformation
}

function Get-Lighthouse([string]$Url, [string]$Label, [int]$Runs = 5) {
  $env:CHROME_PATH = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
  $res = foreach ($i in 1..$Runs) {
    $f = "C:\Zlata\_perf\lh-$Label-$i.json"
    npx --yes lighthouse@13.9.1 $Url --only-categories=performance --preset=desktop --throttling-method=provided --output=json --output-path=$f --quiet --chrome-flags="--headless=new"
    $r = Get-Content $f -Raw | ConvertFrom-Json
    [pscustomobject]@{ score = $r.categories.performance.score * 100; ttfb = $r.audits.'server-response-time'.numericValue
      fcp = $r.audits.'first-contentful-paint'.numericValue; lcp = $r.audits.'largest-contentful-paint'.numericValue; si = $r.audits.'speed-index'.numericValue }
  }
  $med = [pscustomobject]@{ label = $Label; url = $Url; runs = $Runs
    score = Pct $res.score 0.5; ttfb_ms = [math]::Round((Pct $res.ttfb 0.5)); fcp_ms = [math]::Round((Pct $res.fcp 0.5))
    lcp_ms = [math]::Round((Pct $res.lcp 0.5)); si_ms = [math]::Round((Pct $res.si 0.5)) }
  $med | Format-List
  $med | Export-Csv "C:\Zlata\_perf\lh-$Label-$(Get-Date -Format yyyyMMdd-HHmm).csv" -NoTypeInformation
}
```
Comparing two curl summaries: p50 deltas per URL and kind. Negative means EU is faster.
```powershell
function Compare-Perf([string]$Before, [string]$After) {
  $b = Import-Csv $Before; $a = Import-Csv $After
  foreach ($x in $b) {
    $y = $a | Where-Object { $_.name -eq $x.name -and $_.kind -eq $x.kind }
    [pscustomobject]@{ name = $x.name; kind = $x.kind; before_p50 = [int]$x.ttfb_p50; after_p50 = [int]$y.ttfb_p50
      delta_ms = [int]$y.ttfb_p50 - [int]$x.ttfb_p50; non200 = [int]$y.non200; bytes_same = $x.bytes -eq $y.bytes }
  }
}
Compare-Perf C:\Zlata\_perf\perf-baseline-us-<stamp>.summary.csv C:\Zlata\_perf\perf-after-eu-<stamp>.summary.csv | Format-Table -AutoSize
```

### Results (fill in)

| Metric (p50) | M0 `baseline-us` | M1 `rehearsal-us` | M1 `rehearsal-eu` | M2 `after-eu` | Pass? |
|---|---|---|---|---|---|
| Warm TTFB, API (avg of 5 endpoints) | | | | | P2 |
| Warm TTFB, HTML (avg of 5 pages) | | | | | P2 |
| Cold TTFB, API | | | | | P3 |
| Cold TTFB, HTML | | | | | P3 |
| Router `service`, API | | – | | | P4 |
| Lighthouse TTFB / FCP / LCP | | | | | P5 |
| Lighthouse score | | | | | – |

## 6. Steps

### Phase A: Preparation (any time before the cutover)

#### 6.0 ⏸ Performance baseline (M0), before any change
Against today's production (US app + US DB), per §5b:
```powershell
C:\Zlata\_perf\measure-perf.ps1 -BaseUrl https://zlata-weddingfashion.com -Label baseline-us
Get-RouterServiceTimes zlata-weddingfashion baseline-us
Get-Lighthouse https://zlata-weddingfashion.com/ baseline-us
Get-Lighthouse https://zlata-weddingfashion.com/evening-dresses/ed-03 baseline-us-product
```
Fill the M0 column of the §5b results table.

#### 6.1 👤 New Atlas cluster (EU), in the Atlas web UI
At [cloud.mongodb.com](https://cloud.mongodb.com), in the account that owns the current cluster:
- [ ] 1. Look up the **exact database name** (`heroku_…`) in the old project → **Data Explorer**.
- [x] 2. Project switcher → **New Project** `Zlata EU`. Skip adding members.
- [x] 3. **Create cluster**: **M0 (Free)**, provider **AWS**, region **Ireland (eu-west-1)** (see §1 for why). Name **`zlata-eu`** (it can't be renamed later and becomes part of the host). **Untick** "Automate security setup": it would create a user that can read and write *any* database and allow only your current IP. **Untick** "Preload sample dataset".
   _Done 2026-12-29: cluster `zlata-eu`, host `zlata-eu.ucroywj.mongodb.net`._
- [ ] 4. **Network Access**: `0.0.0.0/0` (comment "Heroku dynamic IPs"), because Heroku dynos have dynamic IPs. This is the same as the current cluster. You can do it in the cluster's **Connect** dialog (**Add a Different IP Address**, **not** "Add Your Current IP Address") or under **Security → Network Access**. It must show **Active**.
- [ ] 5. **Database user**: **don't** create it in the **Connect** dialog, because the first user created there gets **atlasAdmin** on the whole project. Close the dialog. Then go to **Security → Database Access → Add New Database User**: Password auth, username `zlata_app`, **Autogenerate Secure Password** (save it in your password manager). **Specific Privileges → `readWrite` on the `heroku_…` database**, collection empty. This is the same least-privilege setup as today, and enough for `mongorestore --drop` and `create_indexes`.
- [ ] 6. **Connect → Drivers** (Ruby / Mongoid), compression **off**, Legacy URI String **off**. Atlas shows the string **without a database name**:
   `mongodb+srv://zlata_app:<db_password>@zlata-eu.ucroywj.mongodb.net/`
   Build the final `DB_URI` by inserting the password and **adding the database name and the same options as the current production URI** (`retryWrites=true&w=majority`, checked 2026-12-29):
   `mongodb+srv://zlata_app:<password>@zlata-eu.ucroywj.mongodb.net/heroku_…?retryWrites=true&w=majority`
   - Without the database name, the driver uses `admin`, where `zlata_app` has no rights, and the app fails.
   - URL-encode the password if it contains special characters (Atlas-generated passwords are alphanumeric).
- [ ] 7. Don't paste the string into chat or any file in the repo. You'll set it directly on the new app in step 6.3.

#### 6.2 ⏸ Create the Heroku app
```powershell
heroku create zlata --region eu --stack heroku-26
heroku buildpacks:set heroku/ruby -a zlata
heroku apps:info -a zlata          # check: Region eu, note the *.herokuapp.com URL
```
If `zlata` turns out to be taken, stop and pick another name together.

#### 6.3 ⏸ Configure
1. Copy the config vars from `zlata-weddingfashion` to `zlata` **except `DB_URI`**, without printing them. A small PowerShell snippet reads `heroku config --json -a zlata-weddingfashion`, drops `DB_URI`, and sends the rest as a JSON body to `PATCH https://api.heroku.com/apps/zlata/config-vars`. The body goes over HTTPS and never appears in the console or the process list.
2. 👤 Set the new database URI yourself:
   `heroku config:set DB_URI="<EU SRV URI>" -a zlata`
3. Check the names only: `(heroku config -a zlata --json | ConvertFrom-Json).PSObject.Properties.Name`. The same 8 keys as the old app must be there.

`SECRET_KEY_BASE` is copied, so admin JWTs issued by the old app stay valid on the new one.

#### 6.4 ⏸ Rehearsal data copy (US → EU)
The EU copy is disposable: it gets replaced (`--drop`) at the cutover. Writes made during testing are therefore harmless.
```powershell
$env:SRC = heroku config:get DB_URI -a zlata-weddingfashion
docker run --rm -e SRC -v C:\Zlata\_dumps:/dump mongo:8.0.34 sh -c 'mongodump --uri="$SRC" --archive=/dump/zlata-eu-rehearsal.archive.gz --gzip'
$env:SRC = $null

$env:DST = heroku config:get DB_URI -a zlata
docker run --rm -e DST -v C:\Zlata\_dumps:/dump mongo:8.0.34 sh -c 'mongorestore --uri="$DST" --archive=/dump/zlata-eu-rehearsal.archive.gz --gzip --drop'
$env:DST = $null
```
Then, right after the restore, compare the **DB fingerprints** (§5a). Everything must be identical, including index keys, because `mongorestore` restores the indexes from the dump:
```powershell
Get-DbFingerprint zlata-weddingfashion C:\Zlata\_dumps\fp-rehearsal-us.json
Get-DbFingerprint zlata                C:\Zlata\_dumps\fp-rehearsal-eu.json
Compare-DbFingerprint C:\Zlata\_dumps\fp-rehearsal-us.json C:\Zlata\_dumps\fp-rehearsal-eu.json
```
A difference here means either an admin edit on production since the dump, or a copy problem. Re-dump and restore, then compare again. Don't continue until the fingerprints are identical.

#### 6.5 ⏸ Deploy and verify (rehearsal data)
```powershell
.\deploy.ps1 -App zlata                       # pushes develop (fcb059f) to zlata
heroku ps:type web=basic -a zlata
heroku run rails db:mongoid:create_indexes -a zlata
```
Checks:
- [ ] Build log: Ruby version OK, no Node install, no `assets:precompile`.
- [ ] `heroku logs --tail -a zlata`: boots, no errors, connects to Atlas EU.
- [ ] After `create_indexes`, fingerprint the EU database again and compare it with `fp-rehearsal-us.json`. Data hashes must still be identical. The index lists should match as well. An extra index on EU is acceptable only if it is declared in a model (`index …` in `app/models`). In that case, also run `create_indexes` on the old app before the cutover.
- [ ] **API snapshot**, before any admin test edit on the EU app. 👤 Record both apps **with admin credentials** (§5a), then compare. Both read the same data (rehearsal copy), so the diff must be empty:
  ```powershell
  # inside the §5a credential block:
  docker compose run --rm -e ADMIN_EMAIL -e ADMIN_PASSWORD web ruby script/api_snapshot.rb snapshot https://zlata-weddingfashion.com tmp/snapshots/rehearsal-us
  docker compose run --rm -e ADMIN_EMAIL -e ADMIN_PASSWORD web ruby script/api_snapshot.rb snapshot https://<zlata-url>.herokuapp.com tmp/snapshots/rehearsal-eu
  # no credentials needed:
  docker compose run --rm web ruby script/api_snapshot.rb compare tmp/snapshots/rehearsal-us tmp/snapshots/rehearsal-eu
  ```
- [ ] Public site on the herokuapp URL in all 4 locales (`en`, `ua`, `ru`, `ro`), a collection page, a product page, `/sitemap.xml`.
- [ ] Admin: log in, then create/edit/delete one `e2e-…` record (allowed, since this is the rehearsal copy).
- [ ] Contact form sends mail (Gmail SMTP does not depend on the region).
- [ ] **Performance gate (M1)**, per §5b. Measure both setups **back to back** in the same session, on the rehearsal data and before the admin test edits:
  ```powershell
  C:\Zlata\_perf\measure-perf.ps1 -BaseUrl https://zlata-weddingfashion.com -Label rehearsal-us
  Get-RouterServiceTimes zlata-weddingfashion rehearsal-us
  C:\Zlata\_perf\measure-perf.ps1 -BaseUrl https://<zlata-url>.herokuapp.com -Label rehearsal-eu
  Get-RouterServiceTimes zlata rehearsal-eu
  Get-Lighthouse https://zlata-weddingfashion.com/ rehearsal-us
  Get-Lighthouse https://<zlata-url>.herokuapp.com/ rehearsal-eu
  Compare-Perf C:\Zlata\_perf\perf-rehearsal-us-<stamp>.summary.csv C:\Zlata\_perf\perf-rehearsal-eu-<stamp>.summary.csv | Format-Table -AutoSize
  ```
  P1–P5 must pass. If the EU app isn't clearly faster, **stop**: there is no reason to cut over.

**Go/no-go before Phase B:** all checks green, including the performance gate (M1).

### Phase B: Cutover (~30–60 min, public site stays up)

The order is chosen so that **no admin edit can be lost** and **the domain never points to an app without data**.

| # | Who | Step |
|---|---|---|
| 1 | 👤 | Check that the apex TTL is already at 300 s (or lower) and that the old TTL (3600 s) has expired since the change. |
| 2 | 👤 | **Start the admin freeze**: nobody edits in the admin until step 6. |
| 3 | ⏸ | **Final dump** of the US cluster → `C:\Zlata\_dumps\zlata-eu-final-<date>.archive.gz` (same command as 6.4). |
| 4 | ⏸ | **Restore** it into the EU cluster with `--drop` (same command as 6.4), then run `heroku run rails db:mongoid:create_indexes -a zlata`. |
| 4a | ⏸ | **Gate: DB fingerprint.** `Get-DbFingerprint zlata-weddingfashion …\fp-final-us.json` (still the US DB) and `Get-DbFingerprint zlata …\fp-final-eu.json`, then `Compare-DbFingerprint`. Data hashes must be **identical**, and the index lists must match, as in 6.5. |
| 4b | 👤 | **Gate: API snapshot with admin credentials** (§5a): `https://zlata-weddingfashion.com` (old app, US DB) → `tmp/snapshots/final-us`, and `https://<zlata-url>.herokuapp.com` (new app, EU DB) → `tmp/snapshots/final-eu`. Then ⏸ `compare tmp/snapshots/final-us tmp/snapshots/final-eu` must report `0 different, 0 unmatched`. **If 4a or 4b fails, stop.** Nothing has changed for users yet: the domain and the old app's DB are untouched. End the freeze and investigate. |
| 5 | ⏸ | **Point the old app at the EU database**: set `DB_URI` on `zlata-weddingfashion` to the EU URI, copied app-to-app through an env var, never printed. From now on both apps read and write **the same EU data**. The old app is a bit slower for the rest of the DNS propagation window, but consistent. The dyno restarts, which causes a few seconds of slower responses. |
| 6 | 👤 | **End the admin freeze.** Any edit, on either app, now lands in the EU database. |
| 7 | ⏸ | `heroku domains:remove zlata-weddingfashion.com -a zlata-weddingfashion` |
| 8 | ⏸ | `heroku domains:add zlata-weddingfashion.com -a zlata` → note the **new DNS target** (`*.herokudns.com`). |
| 9 | 👤 | At the DNS provider: change the apex `ALIAS/ANAME` target to the new DNS target. |
| 10 | ⏸ | `heroku certs:auto:enable -a zlata`, then poll `heroku certs:auto -a zlata` until **Cert issued**. |
| 11 | ⏸ | Verify on `https://zlata-weddingfashion.com`: `Resolve-DnsName` returns the new target, the site works in 4 locales, HTTP→HTTPS redirect and HSTS work, admin login works, the contact form works, `heroku logs -a zlata` has no errors. |
| 11a | 👤 | **After-check: API snapshot** of the live domain with admin credentials → `tmp/snapshots/after`. Then ⏸ `compare tmp/snapshots/final-us tmp/snapshots/after` must report `0 different, 0 unmatched`. This proves the live site, now on the EU app and DB, returns exactly what the US setup returned before the cutover. If admin edits were made after step 6, only the edited items may differ. For a clean comparison, keep the admin freeze until this step. |
| 11b | ⏸ | **After-check: DB fingerprint** of `zlata` → `fp-after-eu.json`, compared with `fp-final-us.json`. It must be identical unless admin edits were made after step 6. This is the last comparison against the US data before Phase C deletes it. |
| 11c | ⏸ | **Performance after the cutover (M2)**, per §5b. First check that DNS resolves to the new target **from your machine** (`Resolve-DnsName zlata-weddingfashion.com`), otherwise you'd be measuring the old app. Then run `measure-perf.ps1 -BaseUrl https://zlata-weddingfashion.com -Label after-eu`, `Get-RouterServiceTimes zlata after-eu` and `Get-Lighthouse` (home and product, label `after-eu`). Compare with `baseline-us` using `Compare-Perf`. P1–P5 must pass. Fill the M2 column. |

Expected impact: between steps 7 and 10, some visitors may briefly see a certificate warning or an error for a few minutes, depending on DNS propagation. This is the same as the Rails 8 cutover.

### Phase C: Cleanup (right after Phase B is verified)

Per the decision in §3, the old resources are deleted as soon as the domain points to the new app and steps 11–11c are green.

- [ ] ⏸ `heroku apps:destroy zlata-weddingfashion --confirm zlata-weddingfashion`
- [ ] 👤 Atlas: **terminate the old US cluster** and delete its project (or keep the empty project).
- [ ] Keep `zlata-eu-final-<date>.archive.gz` (and the rehearsal dump) outside the repo as the last-resort backup.
- [ ] ⏸ Repo updates in a single commit (no frontend change, so no `pnpm build` is needed):
  - [deploy.ps1](deploy.ps1): default `$App = 'zlata'`, and update the help text.
  - [README.md](README.md): app name in the data dump commands, the deploy section and the herokuapp URL notes; mention region `eu`.
  - [CLAUDE.md](CLAUDE.md): "Deploy" note → app `zlata`.
  - [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md): add a short note that production now runs as `zlata` (region `eu`) with Atlas in AWS eu-west-1, pointing to this plan.
- [ ] ⏸ `git remote remove heroku-new` (it points to the destroyed app; `deploy.ps1` doesn't need a remote).
- [ ] 👤 Raise the DNS TTL back to 3600 s after a day or so.
- [ ] Optional, ~7 days later: performance re-check **M3** (`measure-perf.ps1 … -Label day7-eu`), within ±10 % of `after-eu`.
- [ ] Follow-up, out of scope: image optimization. 26 images (~12 MB) from `i.ibb.co` dominate LCP (§5b).
- [ ] Delete `tmp/snapshots/rehearsal-*`, `tmp/snapshots/final-*` and `tmp/snapshots/after`. These contain admin API responses. Keep the `fp-*.json` fingerprints (hashes only) with the dumps.

## 7. Rollback

**Before Phase C** (old app still exists):
1. `heroku domains:remove zlata-weddingfashion.com -a zlata`
2. `heroku domains:add zlata-weddingfashion.com -a zlata-weddingfashion` → 👤 point DNS at the returned target, then wait for the ACM cert.
3. If the problem is the **EU database**, set the old app's `DB_URI` back to the US URI. Any edits made after step 4 of Phase B would then have to be re-applied by hand, or dumped from the EU cluster and restored to the US cluster.

**After Phase C** (old resources deleted): there is no quick rollback. Recovery means fixing forward on `zlata`. In the worst case, create a fresh app or cluster and restore from the final dump archive. This is the trade-off of deleting immediately. It is acceptable here because the new setup runs the same commit with the same data and has been verified in Phase A.

## 8. Risks

| Risk | Mitigation |
|---|---|
| App moved, DB not (cross-Atlantic queries) | Both move. The old app is switched to the EU DB before the domain moves |
| Admin edits lost during the copy | Freeze from the final dump until both apps use the EU DB (Phase B steps 2–6) |
| Copied data silently differs (partial restore, changed values, missing indexes) | DB fingerprint (every document hashed, plus index keys) and an API snapshot with admin endpoints, both as **gates before step 5** (4a/4b) and again after the cutover (11a/11b) |
| DNS propagation / TLS gap | TTL lowered to ≤ 300 s beforehand. Steps 7–10 run back to back |
| Name `zlata` not available | Checked in step 6.2, before anything else depends on it |
| Secrets leaking | Values only move through env vars and the Heroku API. Only key names are ever printed. You set the EU `DB_URI` yourself |
| Atlas M0 has no automatic backups | Rehearsal and final `mongodump` archives kept outside the repo |
| No rollback after immediate deletion | Phase A rehearsal plus step 11 checks must be green before Phase C. Dumps kept |
| Old app slower in steps 5–11 (US app ↔ EU DB) | Lasts only for the DNS propagation window, a few minutes with a low TTL |
| Migration doesn't make the site faster | Measured baseline (M0) and a go/no-go performance gate at the rehearsal (M1, P1–P5) before anything changes for users; confirmed after the cutover (M2) |
| Expecting a big LCP gain that can't happen | LCP is dominated by ~12 MB of images from `i.ibb.co`, which the move doesn't touch. Expectations and follow-up are in §5b |
