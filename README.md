# Venky Traders

A mobile-first agricultural business website built with Next.js, TypeScript, Tailwind CSS, Framer Motion, and React Three Fiber.

## Run locally

Install Node.js 20.9 or newer, then run

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. In development, `/mobile-preview` lets you check the live site at 320, 360, 390 and 430 pixels. For a production build, run `npm run build` followed by `npm run start`.

## Verification

```sh
npm run typecheck
npm run lint
npm test
```

The test command builds the production site and starts it on port 3101. Browser tests use installed Google Chrome by default. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use a different Chromium executable or `PLAYWRIGHT_CHANNEL` to select another supported browser channel.

After a successful build, run `node scripts/preview.mjs` to save viewport screenshots, section screenshots and local timing data in `preview/`. The script starts a separate production server on port 3100. Pass `--variants` for the WebGL fallback and shadow-enabled scene or `--poster` to regenerate the transparent fallback from the 3D model. To check the development preview, run `node scripts/inspect-mobile.mjs` while the development server is running on port 3000.

## Site structure and content

The homepage, menus and footer follow the same order — Home, About, Explore, Our Story, Crop Finder and Contact. Our Story includes a three-stage photo sequence. About and Crop Finder use scroll-linked field imagery. The header and footer share an original seedling and furrow mark. The layout preloads the Latin subsets of Manrope and Cormorant Garamond with Next's local font loader.

- `src/app` contains the page, global styles, icon, metadata and development-only preview. Set `NEXT_PUBLIC_SITE_URL` to the verified HTTPS production URL before building to include a social sharing image.
- `src/config/business.ts` holds the business identity, navigation, Google Maps link and shop coordinates. The Find Us button and footer address both open the shop listing. Hours, phone and WhatsApp remain pending.
- `src/config/catalogue.ts` is the source for the collection and crop finder. Add verified products with unique IDs, names, descriptions, categories and approved crop associations. Empty crop lists keep an item out of crop matching. The collection derives search and category options from these entries. Both sections use `src/components/ui/ProductCard.tsx`.
- `src/components/hero` and `src/components/three` implement the scene. The seed coat splits, the stem grows along a spline, and leaf meshes unfold separately. Custom materials simulate backlighting and dew. A still environment surrounds real geometry for the plant, roots and nearby soil. The camera and leaf angles respond to movement. Software rendering uses fewer droplets and soil grains, limited resolution and no shadow map. Rendering pauses offscreen. Reduced motion presents the mature plant, and browsers without WebGL get `public/images/seedling-poster.webp`, a render of the same model.
- `src/components/layout`, `sections` and `ui` provide the accessible menu, photo sequence and responsive sections. A separate lightweight branch scene loads behind the light sections and footer when they become visible.

## Production security

- `src/proxy.ts` issues a fresh [Content Security Policy nonce](https://nextjs.org/docs/app/guides/content-security-policy) for each HTML response. Run the Next.js server and preserve its HTML cache headers. Static assets can still be cached.
- Production pages accept GET and HEAD. Search and crop matching run in the browser. Revisit the allowed methods and form policy before adding submissions or Server Actions.
- `next.config.ts` sets browser protections and limits image optimization to local WebP files directly under `public/images/`. Use paths like `/images/paddy.webp` without a query string.
- Serve the site over HTTPS. Configure HTTP redirects, request limits and rate limiting at the [hosting or reverse proxy layer](https://nextjs.org/docs/app/guides/self-hosting#reverse-proxy). The production HSTS header applies to the current host for one year.
- Run `npm audit` to check the dependency tree and `npm test` to verify browser behavior and response headers.

## Image sources

The editorial scenes are illustrative AI-generated images. They do not document the actual store, its staff or specific local fields. The [asset notes](ASSETS.md) include each new built-in ImageGen prompt and its project path.

`public/images/leaf-surface.webp` is an AI-generated texture used on the 3D leaves. It was created with the built-in image generation tool using this prompt

> Create a photorealistic botanical texture map for a 3D leaf material. Flat straight-on orthographic macro photograph of the green upper surface of a healthy broadleaf, filling the entire rectangular image edge to edge. A subtle pale green central midrib runs vertically from the bottom center to top center; fine branching secondary veins curve upward diagonally on both sides, with intricate delicate reticulate vein networks and natural mottled chlorophyll variation. Deep forest and olive greens with soft lighter sage highlights, matte waxy surface, gently translucent cellular texture. Even diffuse lighting with no directional shadows or specular glare. This is a flat seamless-looking surface texture, no leaf outline, no background, no borders, no holes, no droplets, no text. Portrait orientation.

`public/images/botanical-editorial.webp` is an AI-generated editorial botanical image, created with the built-in image generation tool. It does not depict the shop or a product. The generation prompt was

> Use case: photorealistic-natural. Asset type: editorial botanical photograph for an agricultural brand website. A close-up macro photograph of a young living green plant in rich dark earth, a few elegant broad leaves with delicate visible veins and tiny natural droplets, shot in soft early morning side light. Deep forest green, muted sage and warm brown palette, soft out-of-focus botanical background, sophisticated fine-art film photography, natural tactile details, quiet premium mood. Vertical 4:5 composition, subject slightly left of center with layers of blurred foliage. No text, no people, no logos, no packaging, no borders.
