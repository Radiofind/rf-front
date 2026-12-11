import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { SvgIconComponent } from './svg-icon.component';

describe('SvgIconComponent', () => {
  it('links to the named symbol of the versioned icon sprite', async () => {
    const fixture = TestBed.createComponent(SvgIconComponent);
    fixture.componentRef.setInput('appIcon', 'bxf-heart');
    await fixture.whenStable();

    const href: string | null = fixture.nativeElement.querySelector('use').getAttribute('href');

    expect(href).toMatch(/^\/assets\/icons\/sprite\.svg\?v=\w+#bxf-heart$/);
  });

  it('hides the icon from assistive technology', async () => {
    const fixture = TestBed.createComponent(SvgIconComponent);
    fixture.componentRef.setInput('appIcon', 'bxf-heart');
    await fixture.whenStable();

    const svg: SVGElement = fixture.nativeElement.querySelector('svg');

    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });
});
