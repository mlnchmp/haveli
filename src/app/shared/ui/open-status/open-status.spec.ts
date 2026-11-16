import { TestBed } from '@angular/core/testing';
import { OpenStatus } from './open-status';

/** Render the status as if it were this UTC time (Bucharest is UTC+2 in November). */
async function renderAt(isoUtc: string) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(isoUtc));
  const fixture = TestBed.createComponent(OpenStatus);
  await fixture.whenStable();
  vi.useRealTimers();
  return fixture.nativeElement as HTMLElement;
}

describe('OpenStatus', () => {
  it('is open between 12:00 and 23:00 Bucharest time', async () => {
    const el = await renderAt('2026-11-11T13:30:00Z'); // Wednesday 15:30 in Bucharest
    expect(el.dataset['state']).toBe('open');
    expect(el.textContent).toContain('Open now, until 23:00');
  });

  it('says when it opens later today', async () => {
    const el = await renderAt('2026-11-11T07:00:00Z'); // 09:00
    expect(el.dataset['state']).toBe('closed');
    expect(el.textContent).toContain('Opens today at 12:00');
  });

  it('says it opens tomorrow after closing', async () => {
    const el = await renderAt('2026-11-11T21:30:00Z'); // 23:30
    expect(el.dataset['state']).toBe('closed');
    expect(el.textContent).toContain('opens tomorrow at 12:00');
  });

  it('is closed all day on Monday', async () => {
    const el = await renderAt('2026-11-16T13:30:00Z'); // Monday 15:30
    expect(el.dataset['state']).toBe('closed');
    expect(el.textContent).toContain('Closed on Mondays, opens Tuesday at 12:00');
  });

  it('points to Tuesday after closing on Sunday', async () => {
    const el = await renderAt('2026-11-15T21:30:00Z'); // Sunday 23:30
    expect(el.dataset['state']).toBe('closed');
    expect(el.textContent).toContain('opens Tuesday at 12:00');
  });
});
