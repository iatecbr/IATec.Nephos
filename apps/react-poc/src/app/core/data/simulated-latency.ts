/** How long the in-memory data of the application takes to answer, in milliseconds. A test gives `0`. */
export const SIMULATED_LATENCY = 600;

/** Answers with `read()` after `latency` milliseconds; with `0` it answers at once, with no timer. */
export function answerAfter<T>(latency: number, read: () => T): Promise<T> {
  if (latency <= 0) {
    return Promise.resolve().then(read);
  }
  return new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(read());
      } catch (error) {
        reject(error);
      }
    }, latency);
  });
}
