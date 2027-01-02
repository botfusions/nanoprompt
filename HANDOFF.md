Status: active - PR 19 (adapt tool, no login) is merged and live; next: update next to 16.5.3 in its own PR, then the items in the local QUALITY_REPORT.md

# NANO PROMPT STUDYO V2 — Session handoff (2027-01-01)

## Session 2027-01-02: adapt tool built, login removed (PR 19 merged, live)

Branch `feat/adapt-tool-no-login`, PR https://github.com/botfusions/nanoprompt/pull/19, merged on 2027-01-02 19:44 TRT with Cenk's yes, merge commit `496d5e1`. Live on aitasvir.com.

### Checked (live, after the deploy of `496d5e1`)
- Parked routes answer 503; `/login` and `/register` redirect to `/`; `/api/prompts` answers 200.
- Homepage has no login text and no "Promptunu Ekle"; 32 cards link to `/generate#ref=N`; `/prompt/12` has the adapt link; the sitemap has no `/login` or `/register`.
- In Chrome, `https://www.aitasvir.com/generate#ref=12` shows the tool with reference #00012.
- Not checked live: mobile width, the copy button, the header link clearing the reference.

### Quality audit (`kalite-denetimi`, 2027-01-02, commit `209e4f8`)
- Score 46/100, grade D. The report is `QUALITY_REPORT.md` in the project root: untracked and listed in `.git/info/exclude`. Do not commit it and do not copy it here.
- None of its findings came from PR 19.
- Tests were not run in the audit. The Vercel Node version is not verified.

### Changed
- `/generate` is the "Prompt Uyarlama Aracı": `components/generate/AdaptTool.tsx` (client) + `lib/adaptPrompt.ts` (`ADAPT_OPTIONS`, `composeAdaptedPrompt`, no imports, no model call). Self-check: `node scripts/check_adapt_prompt.mjs`.
- Cards (`components/PromptCard.tsx`) and `app/prompt/[id]/page.tsx` link to `/generate#ref=<display number>`; video prompts get no link.
- Reference lookup: `/api/prompts?q=#N` matches substrings, so the tool asks for the zero-padded 5-digit number with `limit=100` and picks the item whose `displayNumber` equals N. The `limit=1` form written in the plan below is wrong (a query for #12 returned #5512 first).
- The hash is read with `useSyncExternalStore`. The Next router removes a hash with `pushState`, which fires no `hashchange`, so the tool also listens to the Navigation API (`currententrychange`). Browsers without that API keep the old reference on screen until reload.
- Login removed from the UI: `AuthButton` out of the header, `AddPromptSection` out of the homepage, blur gate and signup modal out of `PromptCard`. `/login` and `/register` redirect to `/` in `next.config.ts` (temporary redirects; the page files stay) and left the sitemap.
- Card copy is now a plain clipboard write. The old per-day copy limit is gone with it (Cenk has to know).
- Parked routes answer 503: `GENERATOR_ENABLED` and `MAINTENANCE_API_ENABLED` in `src/lib/flags.ts`, both `false`. Set a flag to `true` to bring its group back.
- Copy: `app/layout.tsx` description, keywords and JSON-LD; `app/generate/page.tsx` metadata and JSON-LD; `public/llms.txt` (now "6000+"); the credit mentions in the blog post `flux-vs-sdxl-model-karsilastirmasi`.
- Header button text is "Prompt Uyarla" ("Uyarla" under 640 px); page title "Prompt Uyarlama Aracı". Both chosen by the agent, not by Cenk.

### Checked (local)
- Assert script passes; `npx tsc --noEmit` and `npx next build` exit 0; eslint on the changed files 0 errors.
- Dev server on port 3077: parked routes 503, `/login` and `/register` redirect to `/`, `/api/prompts` 200.
- Built-in browser, desktop and 375 px: tool loads prompt 12 from `#ref=12`, chips and fields change the output, a card link opens the right prompt, header link clears the reference, `#ref=0` loads nothing, no horizontal scroll.
- Review: Codex CLI hung for over 12 minutes with no output and was stopped. The review ran with Gemini through `agy` (`--mode plan --sandbox`) on a scratch copy of the diff and the changed files, two rounds. Round 1: one finding fixed (stale reference after the header link), two small ones fixed (`#ref=0`, accessible name of the header link). Round 2: no high or medium finding.

- Text review of the new Turkish copy by the `metin-bakis` agent: one unsourced usage claim in the blog post and the lines that implied video prompts can be adapted were reworded; the "Gün batımı" option now sends "warm sunset light". Left as is: the blog post has no Turkish characters (whole post, older than this work).

### Not checked / left as is
- The Vercel preview (needs login). The live site was checked after the merge, see above.
- `AuthProvider` still wraps the app in `app/layout.tsx`, so the auth SDK loads on every page. Separate cleanup.
- With login gone there is no sign-in path for the admin pages.
- A failed `/api/prompts` request shows "Prompt bulunamadı."; the status texts have no live region; the reference box is not keyboard-focusable.
- Old links of the form `/generate?prompt=...` open the tool empty.
- `public/llms.txt` still lists the auth provider in its stack line; the blog post still has model timing claims.
- On mobile the header help button and the TR box are clipped off-screen (was like this before the change).
- `gemini` CLI is not installed on this machine; `agy` is, and it refuses shell commands in print mode, so the prompt must tell it to use only its file-read tool.

### Next steps
1. Update `next` and `eslint-config-next` to 16.5.3 in its own PR (lockfile has 16.2.7); run `next build` and both check scripts.
2. `src/data/prompts.ts`: a database error returns an empty list, which can then be cached; make it throw.
3. Remove the unused `/api/image-proxy` route; update README and `public/llms.txt`, which still describe credits, the generator and login.
4. Add a `test` script and a PR workflow for lint, `tsc`, `scripts/test_prompts_api.mjs` and `scripts/check_adapt_prompt.mjs`.
5. Small visible bugs listed under "Open findings" below.
6. Later: remove `AuthProvider`, the parked code and the packages only it uses; rename `middleware.ts` to `proxy.ts`; analytics without cookies; Turkish name, description and category per card.

Untracked files that appeared during this session and are not from it: `exports/imageless_deleted_931_backup_2027-01-02.json`, `scripts/score6_queue.json`. Left alone.

## Session 2027-01-01: site review, payments parked, video feed split

### Changed (PR 18 merged 2027-01-01 with Cenk's yes, merge commit `8735641`, live)
- Live check after the production deploy: homepage 0 video cards, counter 5213; `/kategori/video` 200 with video cards; purchase POST 503; `/generate` has no `AggregateOffer`.
- Payments parked behind one flag: `PAYMENTS_ENABLED = false` in `src/lib/credits.ts`. Set it to `true` to bring the purchase flow back.
  - `app/api/credits/purchase/route.ts` returns 503 "Ödeme şu an kapalı" while the flag is off.
  - `components/generate/GeneratePage.tsx` and `CreditBalance.tsx` hide the "+ Kredi Al" button, the package box and the "Kredi satın alın" link. A user without credits sees "Ücretsiz kredi her gün yenilenir".
  - `app/generate/page.tsx` drops the `AggregateOffer` (99.90–999.90 TRY) from the JSON-LD while the flag is off.
  - Untouched on purpose: `src/lib/payment.ts`, `app/api/paytr/callback/route.ts`, `CreditPackages.tsx`, and the PayTR mentions on `/kosullar`, `/gizlilik`, `/hakkimizda`.
- Homepage feed without video: `app/page.tsx` filters with `isVideoPrompt()` before slicing and counting. Before this the first 32 homepage cards were all video and the counter showed 6345.
- Work was done by a Sonnet subagent from a written brief; the main session read the diff and re-ran the checks.
- Verified on a local dev server (port 3077): homepage has 0 "VIDEO PROMPT" cards and shows TOPLAM 5213; `/kategori/video` 200 with video cards; `/api/prompts` total 5213, `slug=video` total 1132; purchase POST 503; `/generate` has no `AggregateOffer`; `npx tsc --noEmit` exit 0.
- Not verified: the signed-in generate screen in a browser (type check and code reading only); mobile layout.
- `.claude/launch.json` (local preview config `aitasvir-dev`, port 3077) was added and is untracked.

### Decisions (Cenk, 2027-01-01)
- Payments wait in the background for now. "Payment" was read as the purchase flow only; the generator stays open with free credits.
- No per-model split or model pages for image prompts: the prompts work in any image generator, and GPT Image and Nano Banana are just the current fashion. The card badge is enough.
- Video prompts belong on their own page, not in the homepage feed.
- Prompt text stays English because it gives better results. A Turkish layer, if built, covers only title, short description and category.

### Open findings from the review (nothing below is fixed)
Security: the findings are kept out of this public repo. They are in the local, untracked file `SECURITY-FINDINGS.local.md` in the project root (listed in `.git/info/exclude`). Read it before setting `PAYMENTS_ENABLED` to `true`.

Visible bugs:
- `app/generate/page.tsx:7`: `generateMetadata` is not exported, so `/generate` carries the homepage title and a canonical to the homepage.
- English titles are uppercased with Turkish rules ("ANİMATİON", "PİXAR").
- Blog, category descriptions and some buttons are written without Turkish characters ("Gorsel Olustur").
- `/kategori/christmas` returns 0 cards but is in the sitemap and first in the filter bar.
- `components/generate/GeneratePage.tsx` has 1 old eslint error (`react/no-unescaped-entities`, about line 192) and 5 unused-variable warnings.

Content numbers (from the public API, 2027-01-01): 5213 image prompts, 1132 video prompts. 2275 image titles are "Gemini NanoBanana" and 2104 are an `@handle`. 4589 have no real category. 2082 have no image. 2274 images are hot-linked from `pbs.twimg.com`. No analytics script is on the site. The sitemap has 32 URLs and no prompt pages.

Corrections to older notes in this file and in the plan files:
- Section 0 below says the homepage feed had no video rows. That was true for `/api/prompts` only; the server-rendered first page was all video until this branch.
- Section 0 below says no row contains the origin name. 228 image URLs are still on the origin CDN host (the second entry of `ALLOWED_DOMAINS` in `app/api/image-proxy/route.ts`) and are visible in the public `/api/prompts` response.
- `PLAN-SAGLIK-DUZELTME.md` says all prompt pages are in the sitemap; they are not.
- `PLAN-GEO-SEO.md` says GPTBot is allowed; the live `robots.txt` blocks it.
- `public/llms.txt` says "3700+" prompts and "Flux, SDXL"; README says 5464.

### Approved plan (Cenk, 2027-01-01): "adapt this prompt" tool, no login, no generation
Goal: the site is a free prompt archive without accounts. A visitor reads a prompt, copies it, or adapts it. The site generates no image and spends no money.

Cenk's answers: new work starts from main after PR 18 (done); old login, credit and generator code is parked, not deleted (delete later as a separate cleanup); the "Promptunu Ekle" section goes away together with login.

How the tool works (v1):
- Page stays at `/generate`. The visitor types subject and setting and picks style, camera, light, atmosphere, colour palette and aspect ratio from text chips (no thumbnails in v1).
- Output is an English instruction block plus the card's original prompt as the reference. Labels are Turkish. Plain string composition in the browser, no model call, no API request.
- A card opens the tool with `/generate#ref=<display number>`; the tool fetches the full prompt client-side (`/api/prompts?q=%23<number>&limit=1` already supports this). Today `components/PromptCard.tsx:380` puts the whole prompt in the URL and `app/prompt/[id]/page.tsx:188` cuts it to 200 characters.
- Option names and fragments are our own wording. Idea source is prompt.stuqio.com (structure only; do not copy its titles, prompts, images or option texts).
- Image prompts only in v1; video cards get no adapt button.

Work list:
1. Compose function + new `/generate` page (`app/generate/page.tsx`: export `generateMetadata`, rewrite JSON-LD `featureList`; `GenerateClient.tsx`; `components/generate/*`).
2. Entry points: `components/Header.tsx:29`, `components/PromptCard.tsx:380`, `app/prompt/[id]/page.tsx:188`.
3. Remove login and signup from the UI: `AuthButton` in the header, `/login` and `/register` redirect to `/`, the blur and "Promptu görmek için giriş yapın" gate in `PromptCard.tsx` (about lines 300-330) so prompts are readable by everyone, `GhostSignupModal`, `AddPromptSection`. Drop `/login` and `/register` from `app/sitemap.ts`.
4. Park the old routes behind flags so they return 503: `/api/generate`, `/api/generate/prompt-enhance`, `/api/credits`, and the items in `SECURITY-FINDINGS.local.md`.
5. Copy that still promises generation or credits: `app/layout.tsx` description and keywords, `public/llms.txt`, the "3 kredi" texts.
6. Out of scope: PayTR and credit sentences on `/kosullar`, `/gizlilik`, `/hakkimizda`; Supabase credit and user tables; removing dependencies.

Done means: no login or signup button; prompt text readable without login; card button opens the tool with the full prompt; output English; using the tool sends no request to `/api/generate*` or `/api/credits`; those routes return 503; `/generate` has its own title and canonical; `npx tsc --noEmit` and the Vercel build pass; mobile layout checked with the built-in browser's mobile preset (mobile has not been seen at all yet).

Checks to run: an assert-based script for the compose function (no test runner in the repo, add no dependency); curl on the parked routes; local dev server via `.claude/launch.json` (`aitasvir-dev`, port 3077).

Process: Sonnet subagent implements from a five-part brief, the main session reads the diff and re-runs the checks (Cenk: "sen iş yapma, Sonnet'i yönlendir"). Run the `codex-review` skill before the PR. The repo is PUBLIC: keep PR and commit text neutral about why routes close. Push a branch and open a PR; merge only after Cenk's yes. Estimate given to Cenk: about 3 hours.

### Other notes from 2027-01-01
- Vercel: the second project `nanoprompt-j6gt` shows "Deployment Blocked: the project was paused" on every push (read in the Vercel dashboard). It is not caused by our changes. The real project is `nanoprompt`. Vercel Web Analytics is not enabled on either.
- Vercel preview URLs need a Vercel login. Vercel is signed in inside BrowserOS neo (Cenk), not in Chrome.
- Antigravity was generating images for 25 image-less cards in this same folder; its image quota ran out and it is waiting (Cenk, 2027-01-01). Do not touch `public/images/`, `scripts/image_generation_queue.json`, `scripts/sync_image_to_card.js`, `scripts/check_queue_status.js`; expect new untracked files there.
- Ideas taken from prompt.stuqio.com and not started: a curated front selection, a unique Turkish name per card, an EN/TR toggle (prompt stays English), tags, aspect ratio, "similar prompts", Turkish slugs, own-hosted resized images.

### Next steps
1. Brief the Sonnet subagent for work list items 1-5 on `feat/adapt-tool-no-login`, then review and verify.
2. `codex-review`, PR, Cenk's yes, merge, live check.
3. Small visible bugs above (Turkish characters, christmas category).
4. Later: analytics without cookies; Turkish name, description and category per card; images to own storage; prompt pages into the sitemap only after titles are fixed; steady import of new prompts (last card is dated 2026-10-24).

---

# Older handoff (2026-10-25)

## 0. Video prompts section (2026-10-25, latest)
- Imported 1,132 video prompts (Seedance 2.0/2.5, Grok Imagine, Gemini, Claude Opus 5.5) into `banana_prompts` as display numbers **#5513 – #6644**, category `['video']`, `author = Botfusions`, `source = botfusions`, `approved = true`, `created_at` = original publish date. Table total: 5504 → **6636**.
- Source archive: `~/Documents/open/youmind-video-prompts/md/` (1,164 files). 32 prompts with CJK characters were skipped because `getAllPrompts()` hides them. Report: `video_import_report.json`.
- Rule from the user: the origin name must never appear on the site. 452 covers that sat on the origin CDN were copied to the Supabase bucket `image/video-prompts/<id>.jpg`; twimg covers kept as-is. New rows contain no origin string in any field (verified by query).
- Script: `scripts/import_video_prompts.js <md-dir> [--dry-run] [--limit N]`, idempotent (skips rows with the same title + prompt start).
- Code: `Video` added to `CATEGORIES`/`CATEGORY_MAP` (`src/data/prompts.ts`) and to the sitemap map; `isVideoPrompt()` in `src/data/filter.ts` keeps video rows out of the homepage "Tümü" feed; card tab reads "VIDEO PROMPT" for them; header got a "Video Promptlar" button to `/kategori/video`; category metadata has a video description.
- Verified locally (`next dev`, port 3077): `/kategori/video` 200 with 1,132 items, homepage first 100 contain no video rows, header link present.
- Committed as `10d77eb` and pushed to `botfusions/nanoprompt` main. Vercel auto-deployed; live check: `https://www.aitasvir.com/kategori/video` returns 200 with 1,132 items, no origin string in the HTML, header button visible on the homepage.
- Still untracked from the previous session, not part of the commit: `public/images/prompt_*.png` (6 files), `scripts/check_queue_status.js`, `scripts/sync_image_to_card.js`, `scripts/image_generation_queue.json`, `.claude/settings.json`.
- Open items: Grok Imagine, Gemini and Claude Opus 5.5 badges fall through to the gray default in `lib/modelHelper.ts` (Seedance has its own cyan rule); the homepage ISR is 3600 s, so cached visitors see the new header button within an hour. The 140 old image rows that carried `source = 'YouMind'` from an earlier migration were updated to `botfusions` on the user's request; their display numbers are in `exports/source_youmind_backup_2026-10-25.json`. No row in the table contains the origin name any more.

## 1. Twitter Prompts İçe Aktarımı (En Son)
1. **`scripts/import_twitter_prompts.js` çalıştırıldı:**
   - `twitter_prompts` tablosundaki 48 kaydın tamamı `banana_prompts`'a aktarıldı (48 başarılı, 0 hata).
   - Yeni kart numaraları: **#05465 – #05512**. `banana_prompts` toplam: 5456 → **5504**.
   - Aktarılan kayıtlar `twitter_prompts`'tan silindi, tablo artık boş (REST ile doğrulandı).
   - Model tespiti script içinde otomatik yapıldı (GPT Image 2 / Midjourney / Flux vb.).
2. **Eksik bilgi:** 1 kayıtta görsel yok — **#05486** (`id: 753a3b77-06cb-4681-bd0b-ac78059413f1`, "Girl character map" prompt'u). Detay `eksik_bilgi_raporu.json`'da; görsel üretimi bu id üzerinden yapılacak.

## 2. Canlı Site Doğrulaması
- Deploy gerekmedi: kart verisi Supabase'ten canlı geliyor, kod değişmedi.
- `aitasvir.com/api/prompts` yeni kartları veriyor (#5505–#5512 en yeniler arasında).
- `/prompt/5465`, `/prompt/5486`, `/prompt/5512` → hepsi 200.
- Ana sayfa ISR (`revalidate = 3600`): HTML en geç 1 saatte kendini yeniler; lazy-load listesi yenileri şimdiden gösteriyor.

## 3. Bilinen Sorun: Vercel Erişimi
- Vercel CLI: `vercel whoami` → "Not authorized".
- Vercel MCP token'ı: 403, `cenks-projects-305eb3e7` scope'una erişimi yok.
- Deployment geçmişi doğrulanamadı; canlı kontrol curl ile yapıldı.
- Deploy gerektiğinde önce `vercel login` yapılmalı. (CLI 59.4.0, güncel sürüm 62.2.0.)

## Önceki Oturum (2026-09-06, tamamlandı)
- Dinamik model rozetleri (`lib/modelHelper.ts`) + tam ekran lightbox (`components/ImageLightboxModal.tsx`) → commit `c36600e`, origin'e push'lu.

## Durum
- Veritabanı değişiklikleri kalıcı (Supabase). Kod değişikliği yok, commit gerekmiyor.
- Bekleyen iş: #05486 için görsel üretimi.
