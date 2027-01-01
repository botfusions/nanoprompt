Status: active - get Cenk's yes to merge the PR from `fix/park-payments-split-video-feed`, then check the live homepage

# NANO PROMPT STUDYO V2 — Session handoff (2027-01-01)

## Session 2027-01-01: site review, payments parked, video feed split

### Changed (branch `fix/park-payments-split-video-feed`, PR open, not merged, not live)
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

### Next steps
1. Cenk's yes, then merge the PR; check the live homepage (no video cards, counter 5213) and `/generate` (no buy button).
2. Work through `SECURITY-FINDINGS.local.md` with Cenk, in its order.
3. Decide with Cenk whether the generator stays open.
4. Small visible bugs above (metadata export, Turkish characters, christmas category).
5. Ideas not started: analytics without cookies; Turkish title, description and category per card; copy images to own storage; prompt pages into the sitemap only after titles are fixed; a steady import of new prompts (last card is dated 2026-10-24).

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
