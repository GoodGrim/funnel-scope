# Funnel Scope

An offline tool for checking where visitors leave a store funnel. Enter one count per stage and see the percentage that reaches each step. The example uses fictional store data.

## Try it

Download and open `funnel-scope.html` in a modern browser.

1. The example starts with 12,000 visitors and ends with 972 orders. That gives an overall conversion rate of 8.1%.
2. Look at **View product → Add to cart**. Of the 7,200 visitors who viewed a product, 2,160 added it to their cart. The other 5,040 account for a 70% drop, the largest in the example.
3. Change **Add to cart** to 3600. The highlight moves to **Start checkout**. Try adding a stage after orders, such as **Order delivered**, with a count of 940.
4. Choose **Export report** to download a plain text summary. **Load example** restores the original values.

Edits stay in the current page. Reloading clears them. There are no network requests or saved accounts.

## What the numbers mean

Use the same group of unique visitors throughout the funnel. Each stage must be a subset of the previous one. Mixing page views, repeat events and unique visitors can produce misleading results.

- Each bar shows the stage count divided by the entry count. Overall conversion is the final count divided by entry.
- Each drop is the number of visitors lost between two stages divided by the visitor count at the earlier stage. The first transition wins a tie. The chart identifies where to investigate, without attributing a cause.
- A zero denominator produces a dash. Going from a positive count to zero is a 100% drop.
- Use 2 to 10 distinct stage names and whole counts from 0 to 999,999,999.

## Develop

Open `index.html` alongside the source files. With Node.js 22 or later, run these commands from this folder:

```sh
node --test core.test.js
node build.mjs
```

The build checks both scripts and bundles them with the stylesheet into `funnel-scope.html`. No dependencies to install.

This portfolio demo was built with AI assistance for the interface, calculations, sample data and tests.
