import { TestBed } from '@angular/core/testing';
import { ConsentService } from './consent.service';

describe('ConsentService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('asks until the visitor chooses, keeping things for the tab only meanwhile', () => {
    const consent = TestBed.inject(ConsentService);
    expect(consent.open()).toBe(true);
    expect(consent.storage()).toBe(sessionStorage);
  });

  it('on accept, moves what the tab kept to this device and stops asking', () => {
    sessionStorage.setItem('haveli.lang', 'ro');
    const consent = TestBed.inject(ConsentService);
    consent.accept();
    expect(consent.open()).toBe(false);
    expect(localStorage.getItem('haveli.consent')).toBe('accepted');
    expect(localStorage.getItem('haveli.lang')).toBe('ro');
    expect(sessionStorage.getItem('haveli.lang')).toBeNull();
  });

  it('on refuse, removes what was kept on the device and keeps it for the tab only', () => {
    localStorage.setItem('haveli.consent', 'accepted');
    localStorage.setItem('haveli.basket', '{"lines":[],"mode":"collection"}');
    const consent = TestBed.inject(ConsentService);
    consent.refuse();
    expect(localStorage.getItem('haveli.consent')).toBe('refused');
    expect(localStorage.getItem('haveli.basket')).toBeNull();
    expect(sessionStorage.getItem('haveli.basket')).toContain('collection');
    expect(consent.storage()).toBe(sessionStorage);
  });
});
