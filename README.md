# Radeon Arena

A static **LLM performance leaderboard for AMD Radeon GPUs**.

Radeon Arena is now a pure display site: it does not run benchmarks, accept web-form submissions, host an admin console, or maintain a database. The benchmark source of truth lives in [`radeon-arena/radeonrun`](https://github.com/radeon-arena/radeonrun), where recipes and measured result JSON files are versioned in git.

## Current Architecture

```mermaid
flowchart LR
  RR["radeonrun\nrecipes/*.yaml + results/*.json"] --> B["results/bundle.json"]
  B --> BUILD["pnpm build fetches bundle"]
  BUILD --> UI["Radeon Arena static site\n/data/bundle.json + client-side aggregation"]
```

- Data source: bundled static file `/data/bundle.json` (downloaded from `radeonrun/results/bundle.json` during `pnpm build`)
- Website: `https://radeon-arena.com/`
- No runtime API routes, no Postgres, no auth tokens, no admin UI
- Submit flow: users open a pull request in `radeon-arena/radeonrun` with a recipe and measured result file
- Public policy pages: `/terms`, `/privacy`, and `/data-policy`
- Two languages: English at the root (`/docs`), Chinese under `/zh` (`/zh/docs`). Every page and every blog post exists in both. The account pages (`/me`, `/login`, `/device`) are served by the API service and are English only.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 App Router, `output: "export"` |
| Styling | Tailwind CSS |
| Data | GitHub raw `radeonrun/results/bundle.json` |
| Hosting | Static web hosting |

## Development

```bash
pnpm install
pnpm dev
# open http://localhost:3000
```

Build the static export:

```bash
pnpm build
# output is written to ./dist
```

## Production

Production serves the static export at:

```text
https://radeon-arena.com/
```

Deployment is a static-file publish of the generated `dist/` directory.

## Static Export

```bash
pnpm build
# output is written to ./dist
```

## Project Layout

```text
src/
  app/
    (en)/                      # English routes, root layout with lang="en"
      page.tsx                 # homepage
      [hw]/[[...rest]]/page.tsx  # /{hw}/{tab}
      blogs/page.tsx, blogs/[slug]/page.tsx
      docs/page.tsx            # API docs
      handbook/page.tsx        # ROCm Assistant, a chat (asks /api/handbook/chat of the A2A service)
      terms/, privacy/, data-policy/
      leaderboard/page.tsx     # legacy redirect to /strix/leaderboard
    (zh)/zh/                   # the same routes in Chinese, root layout with lang="zh-CN"
    sitemap.ts                 # both languages, with hreflang
  views/                       # page bodies shared by both languages (home, device tabs, blog)
  components/
    SiteLayout, Header, Footer, LangSwitch, LangProvider, HomeNewModels (home page panel), leaderboard views
    handbook/                       # the ROCm Assistant chat: conversations, answers, sources
    leaderboard/ModelNavigator.tsx  # brand / model / framework navigator (leaderboard and recipes pages)
    leaderboard/useNavUrl.ts        # keeps the navigator selection in the address bar
  lib/
    i18n.ts                    # Lang, lp() for /zh paths, t() for strings
    blog.tsx                   # hand-written posts (POSTS and POSTS_ZH)
    blogModels.tsx             # generated model and engine posts, both languages
    blogUi.tsx                 # blog typography and the BlogPost type
    githubData.ts              # reads /data/bundle.json in the browser
    modelBrand.ts              # model -> official publisher, official repo and release date
    benchmarkMapping.ts         # maps raw radeonrun rows -> Benchmark[]
    aggregate.ts                # snapshot/carousel aggregation
    scoring.ts                  # users/orgs leaderboard scoring
    types.ts                    # domain model
```

## Data Flow

1. A recipe is added to `radeonrun/recipes/*.yaml`.
2. The radeonrun `reproduce.yml` workflow runs it on a self-hosted Radeon runner.
3. The workflow commits `results/<device>/<recipe>.json` plus regenerated `results/index.json` and `results/bundle.json`.
4. The radeon-arena build downloads that bundle into `public/data/bundle.json`.
5. The static site reads `/data/bundle.json` and aggregates the leaderboard in the browser.

## Home page

`src/views/HomeView.tsx` introduces the whole site, not only the leaderboard:

- **Hero**: what the site is for, next to `HomeNewModels`, a live panel with one tab per device. It lists the five most recently released models on the board (release date from `RELEASED` in `src/lib/modelBrand.ts`) with their best single-request `tg128` speed; a row opens the leaderboard filtered to that model.
- **Where to start**: the four things on the site (leaderboard, recipes, Radeon Deploy Helper, Radeon Arena A2A), each introduced by what the visitor wants to do. Keep the wording in step with the pages it links to and do not describe anything that is not live.
- **Where the information comes from**: Radeon Arena measurements, official AMD material and the communities (same facts as the A2A page), then the projects in `PROJECTS` (`src/lib/site.ts`).

The site is about running AI on Radeon in general, not only LLMs, and its information is not only our own measurements: keep the hero, the page title and the description that broad. Name a model type on the page only once the site has it.
- **From the blog**: the three newest posts from `allPosts()`.

## Brand / model / framework navigator

The leaderboard and the recipes page of every device (`/{hw}/leaderboard`, `/{hw}/recipes`) start with the same navigator: a device row, brand cards, then model chips, then framework chips. The device chips are links to the same tab on the other device and keep the current selection (these two tabs have no separate device switch at the top; the submit tab still has one). A selection filters the table or the recipe list below it and is kept in the address bar as `?brand=&model=&framework=`, so a filtered view can be shared; a value the page does not have falls back to all. The device is in the path, so a copied address carries all four choices, for example `/strix/leaderboard/?brand=qwen&model=qwen4-35b-a3b&framework=llama.cpp`; "all" leaves its parameter out. The other controls (test type, concurrency, GPU count, quantization, search text) are not in the address.

- **Brand** is the official publisher of the original weights on Hugging Face / ModelScope, not a guess from the model name. Requantized or re-uploaded repos (unsloth, bartowski, ggml-org, ...) do not count; a fine-tune belongs to whoever published it.
- **Model** is the canonical name after stripping packaging and quantization suffixes (`canonicalModel()` in `src/lib/modelBrand.ts`). Models are listed newest first, by the creation date of the official repo on Hugging Face.
- **Framework** is the engine name shown on the leaderboard (llama.cpp, vLLM, SGLang, Strata, Radiance).

When a new model enters the bundle, register it in `src/lib/modelBrand.ts`, otherwise it shows under "Unlisted":

1. `OFFICIAL`: canonical lowercase model name -> `[brand id, official Hugging Face repo]`.
2. `RELEASED`: official repo -> `createdAt` date from the Hugging Face API.
3. A new publisher also needs an entry in `BRANDS`, its Hugging Face organization avatar as `public/brand-logos/<brand id>.webp` (200 px), and its id in `LOGOS` in `ModelNavigator.tsx`.

Then open the three device pages of both tabs in a local build and check that no "Unlisted" card appears.

The recipes page also has a sort order (`SORTS` in `RecipesView.tsx`), kept in `?sort=`: `overall` (default, left out of the address: newest models first, then fastest single request within a model), `single` (speed at concurrency 1), `peak` (the best measured point shown on the card), `released` (model release date) and `updated` (`generated_at` of the result file). Models without a release date sort last.

## Languages

- Client components read the language with `useLang()`; server pages get a `lang` prop. Internal links go through `lp(lang, path)` so Chinese pages stay under `/zh`.
- Canonical and hreflang for `/`, `/docs`, `/blogs`, `/handbook`, the device tabs and the policy pages (and their `/zh` twins) come from nginx `Link` headers without a trailing slash; those pages declare none in HTML. Blog posts declare theirs in HTML, with a trailing slash.
- A hand-written post needs both versions in `src/lib/blog.tsx`; the build fails if the English and Chinese slugs differ.

## Blog posts generated from the bundle

The model and engine posts are generated in English and Chinese. Use the exact bundle intended for the leaderboard, not a second download from a moving branch. From the website root, with `RADEONRUN_BUNDLE_URL` pointing to that release snapshot:

```bash
export RADEONRUN_BUNDLE_URL=/absolute/path/to/bundle-snapshot.json
node scripts/fetch-bundle.mjs && \
  python3 scripts/gen-blog-posts.py public/data/bundle.json > src/lib/blogModels.tsx.tmp && \
  mv src/lib/blogModels.tsx.tmp src/lib/blogModels.tsx && \
  pnpm run build
```

The generator reports unknown model IDs rather than omitting results. Register distinct model variants in `scripts/gen-blog-posts.py` and add their bilingual stories in `scripts/blog_stories.py`. The generator checks measurements and bilingual numeric consistency before rendering. Strata examples link their recipe commands to the configuration revision recorded in the bundle; a GGUF filename does not imply llama.cpp. Before publishing, compare the rendered table for each changed configuration with the leaderboard, including GPU count, quantization and concurrency.

## License

MIT
