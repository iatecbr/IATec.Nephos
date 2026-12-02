/** The simulated latency: no timer at zero, the wait otherwise, and a failure of the reader reaching the caller. */
import { TestBed } from '@angular/core/testing';
import { answerAfter, SIMULATED_LATENCY } from './simulated-latency';
describe('the simulated latency', () => {
  afterEach(() => vi.useRealTimers());
  it('answers at once with zero, with no timer', async () => {
    vi.useFakeTimers();
    await expect(answerAfter(0, () => 'ready')).resolves.toBe('ready');
    expect(vi.getTimerCount()).toBe(0);
  });
  it('answers only after the wait', async () => {
    vi.useFakeTimers();
    let answered = false;
    const answer = answerAfter(500, () => 'ready').then((value) => {
      answered = true;
      return value;
    });
    await vi.advanceTimersByTimeAsync(499);
    expect(answered).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await expect(answer).resolves.toBe('ready');
  });
  it('rejects when the reader throws, with or without a wait', async () => {
    vi.useFakeTimers();
    const fail = (): never => {
      throw new Error('offline');
    };
    await expect(answerAfter(0, fail)).rejects.toThrow('offline');
    const waiting = expect(answerAfter(10, fail)).rejects.toThrow('offline');
    await vi.advanceTimersByTimeAsync(10);
    await waiting;
  });
  it('is 600 milliseconds in the application, so the loading can be seen', () => {
    expect(TestBed.inject(SIMULATED_LATENCY)).toBe(600);
  });
});
