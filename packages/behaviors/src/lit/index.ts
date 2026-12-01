/**
 * The adapters of the Nephos behaviors to Lit (P145, item 3). Each one is a function that registers
 * a plain object with `host.addController(...)`, only where a behavior has a lifecycle to clean.
 */
export { useTabStops } from './tab-stops';
