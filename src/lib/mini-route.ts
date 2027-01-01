// The mini chart's route, as numbers only, so it can be tested without a browser
// (scripts/mini-route.test.mjs). A place on it is the island's position in the list, and
// anything between two whole numbers is open water. Heights are out of 100.

/** The route's height at a place. It dips under the first island, over the second, and so on. */
export const routeY = (at: number) => 50 + 7 * Math.cos(Math.PI * at);

/** How far across the chart a place is, from 0 to 1. */
export const across = (at: number, count: number) => (at + 0.5) / count;

/** The place that far across, kept between the first island and the last. */
export const placeAt = (share: number, count: number) => Math.min(count - 1, Math.max(0, share * count - 0.5));

/** How open a project's card is, from 0 to 1, with the boat this many islands away. */
export const openness = (away: number) => Math.min(1, Math.max(0, (0.5 - Math.abs(away)) / 0.24));

/** The island to call at first: the next one, or the first from the last. */
export const nextStop = (current: number, count: number) => (current + 1) % count;
