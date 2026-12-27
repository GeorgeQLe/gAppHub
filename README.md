# gAppHub

A launcher for the EXPLe Corp products, styled like a phone home screen. Swipe
between pages of apps, search, open an app's details and follow its link.

Built with Next.js, React and Tailwind CSS. There is no database or sign-in.

## Run it

Needs Node.js 22 and pnpm 10.

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

## Add or change a product

Edit `public/data/products.json`. The fields are defined in
`src/types/product.ts`.

| Field | Meaning |
| --- | --- |
| `id`, `name`, `url`, `description` | Shown on the icon and in the details |
| `icon` | Icon name, resolved in `src/lib/icon-utils.ts` |
| `badge` | `L`, `B`, `N`, `C` or `null`; the legend in the app explains them |
| `dock` | `true` puts the product in the dock instead of the grid |
| `featured`, `order` | Featured products come first, by `order` |
| `longDescription`, `screenshots`, `testimonials` | Optional details |

To load the list from elsewhere, set `NEXT_PUBLIC_PRODUCTS_URL` to a JSON file
of the same shape. If it cannot be loaded, the built-in list is used.

## Check a change

```bash
pnpm lint
pnpm test
pnpm build
```
