# Demo shop

A one-page sample store for trying the plugin: header, hero, product grid with badges and sale prices, pricing plans, newsletter form and footer. Plain HTML and CSS with inline SVG pictures, no JavaScript and no outside requests, so a DOM snapshot renders the same on SmartUI.

## Run the demo

1. Serve it: `npx serve examples/demo-shop -l 3000` (or `python3 -m http.server 3000` from this folder).
2. Ask your agent: "Baseline http://localhost:3000 as Shop in SmartUI".
3. Make one or two of the edits below.
4. Ask: "Compare http://localhost:3000 after my change".

## Edits that show well

| Edit in `styles.css` or `index.html` | What the review should report |
| --- | --- |
| `.add` background `var(--green)` → `var(--red)` | Every "Add to cart" button changed colour, one group |
| `.hero h1` font-size `48px` → `56px` | The headline grew; with `smartIgnore`, the content it pushed down is not flagged |
| Baking dish price `$52.00` → `$49.00` | One text change in one card |
| Remove the "Only 3 left" badge | A missing element on the storage jars card |
