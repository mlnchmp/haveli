import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'arrow'
  | 'plus'
  | 'minus'
  | 'close'
  | 'target'
  | 'phone'
  | 'check'
  | 'chilli'
  | 'star'
  | 'thali';

/**
 * Design-system icons: line icons on a 16px grid at 1.5–1.6px stroke, plus the
 * filled star and chilli and the thali. They take the colour of the text around them.
 * Size them with CSS width/height on the host.
 */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[attr.data-name]': 'name()' },
  styles: `
    :host {
      display: inline-block;
      width: 16px;
      height: 16px;
      flex: none;
      line-height: 0;
    }
    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }
  `,
  template: `
    @switch (name()) {
      @case ('arrow') {
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      }
      @case ('plus') {
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      }
      @case ('minus') {
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M3 8h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      }
      @case ('close') {
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      }
      @case ('target') {
        <svg viewBox="0 0 16 16" focusable="false">
          <g fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="8" r="4.5" />
            <path d="M8 1v2.5M8 12.5V15M1 8h2.5M12.5 8H15" />
          </g>
        </svg>
      }
      @case ('phone') {
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M5.2 1.8l1.6 3.1-1.3 1.3c.8 1.7 2.1 3 3.8 3.8l1.3-1.3 3.1 1.6-.6 2.6c-.1.4-.5.7-.9.7C6.9 13.4 2.6 9.1 2.5 3.8c0-.4.3-.8.7-.9z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
        </svg>
      }
      @case ('check') {
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      }
      @case ('chilli') {
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M11.6 2.2c.4.9.2 1.7-.4 2.2 1.6.9 2 2.9 1 4.9-1.3 2.6-4.6 4.6-8.9 4.7-.6 0-.8-.6-.3-.9 2.6-1.4 4-3.3 4.6-5.6.5-1.8 1.6-2.9 3.2-3.1.2-.6.1-1.3-.3-1.8z" fill="currentColor" />
        </svg>
      }
      @case ('star') {
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M12 1.5l2.6 4.2 4.8-1.1-1.1 4.8 4.2 2.6-4.2 2.6 1.1 4.8-4.8-1.1L12 22.5l-2.6-4.2-4.8 1.1 1.1-4.8L1.5 12l4.2-2.6-1.1-4.8 4.8 1.1z" fill="currentColor" />
        </svg>
      }
      @case ('thali') {
        <svg viewBox="0 0 24 24" focusable="false">
          <g fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="7.2" r="2.6" />
            <circle cx="7.6" cy="13.6" r="2.6" />
            <circle cx="16.4" cy="13.6" r="2.6" />
            <path d="M10 18.2h4" />
          </g>
        </svg>
      }
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
}
