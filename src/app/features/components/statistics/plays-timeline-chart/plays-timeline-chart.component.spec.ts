import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PlaysTimelineChartComponent } from './plays-timeline-chart.component';
import { StatisticsGranularityEnum } from '../../../../core/enums/statistics-granularity.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { ITimelinePoint } from '../../../../core/models/statistics.model';

describe('PlaysTimelineChartComponent', () => {
  const points: ITimelinePoint[] = [
    { start: '2026-11-17T00:00:00', plays: 120, downloads: 4 },
    { start: '2026-11-18T00:00:00', plays: 260, downloads: 9 },
    { start: '2026-11-19T00:00:00', plays: 90, downloads: 1 },
  ];

  const createFixture = async (
    granularity: StatisticsGranularityEnum = StatisticsGranularityEnum.DAY,
    timeline: ITimelinePoint[] = points,
  ): Promise<ComponentFixture<PlaysTimelineChartComponent>> => {
    await TestBed.configureTestingModule({
      imports: [PlaysTimelineChartComponent],
    }).compileComponents();

    const fixture: ComponentFixture<PlaysTimelineChartComponent> = TestBed.createComponent(
      PlaysTimelineChartComponent,
    );
    fixture.componentRef.setInput('points', timeline);
    fixture.componentRef.setInput('granularity', granularity);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<PlaysTimelineChartComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  const pressKey = async (
    fixture: ComponentFixture<PlaysTimelineChartComponent>,
    key: string,
  ): Promise<void> => {
    element(fixture)
      .querySelector('.timeline__plot')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: key }));
    await fixture.whenStable();
  };

  it('scales the axis to whole steps above the busiest day', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();

    expect(
      Array.from(element(fixture).querySelectorAll('.timeline__y-label'), (label: Element) =>
        label.textContent.trim(),
      ),
    ).toEqual(['0', '100', '200', '300', '400']);
  });

  it('shows the plays and downloads of the day reached with the keyboard', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();

    await pressKey(fixture, 'ArrowRight');
    await pressKey(fixture, 'ArrowRight');

    expect(
      Array.from(element(fixture).querySelectorAll('.timeline__tooltip p'), (row: Element) =>
        row.textContent.replace(/\s+/g, ' ').trim(),
      ),
    ).toEqual(['Wed, November 18', 'Plays 260', 'Downloads 9']);
  });

  it('hides the details again on escape', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();
    await pressKey(fixture, 'ArrowLeft');

    await pressKey(fixture, 'Escape');

    expect(element(fixture).querySelector('.timeline__tooltip')).toBeNull();
  });

  it('names months instead of days on a monthly timeline', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture(
      StatisticsGranularityEnum.MONTH,
    );

    expect(element(fixture).querySelector('.timeline__x-label')?.textContent.trim()).toBe('Nov');
  });

  it('names the hours on an hourly timeline', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture(
      StatisticsGranularityEnum.HOUR,
      [
        { start: '2026-11-19T13:00:00', plays: 3, downloads: 0 },
        { start: '2026-11-19T14:00:00', plays: 5, downloads: 1 },
      ],
    );

    expect(
      Array.from(element(fixture).querySelectorAll('.timeline__x-label'), (label: Element) =>
        label.textContent.trim(),
      ),
    ).toEqual(['13:00', '14:00']);
  });

  it('tells a week by the day it starts', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture(
      StatisticsGranularityEnum.WEEK,
    );

    await pressKey(fixture, 'ArrowRight');

    expect(element(fixture).querySelector('.timeline__tooltip-date')?.textContent.trim()).toBe(
      'Week of Nov 17, 2026',
    );
  });

  it('lists every point in a table for screen readers', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();

    expect(element(fixture).querySelectorAll('tbody tr')).toHaveLength(3);
  });

  it('shows the day under the pointer', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();
    const plot: HTMLElement = element(fixture).querySelector('.timeline__plot')!;
    plot.getBoundingClientRect = (): DOMRect => ({ left: 100, width: 300 }) as DOMRect;

    plot.dispatchEvent(new MouseEvent('pointermove', { clientX: 400 }));
    await fixture.whenStable();

    expect(element(fixture).querySelector('.timeline__tooltip-date')?.textContent.trim()).toBe(
      'Thu, November 19',
    );
  });

  it('shows nothing while the plot has no width yet', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();
    const plot: HTMLElement = element(fixture).querySelector('.timeline__plot')!;
    plot.getBoundingClientRect = (): DOMRect => ({ left: 0, width: 0 }) as DOMRect;

    plot.dispatchEvent(new MouseEvent('pointermove', { clientX: 10 }));
    await fixture.whenStable();

    expect(element(fixture).querySelector('.timeline__tooltip')).toBeNull();
  });

  it('shows nothing under the pointer on an empty timeline', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture(
      StatisticsGranularityEnum.DAY,
      [],
    );
    const plot: HTMLElement = element(fixture).querySelector('.timeline__plot')!;
    plot.getBoundingClientRect = (): DOMRect => ({ left: 0, width: 300 }) as DOMRect;

    plot.dispatchEvent(new MouseEvent('pointermove', { clientX: 10 }));
    await fixture.whenStable();

    expect(element(fixture).querySelector('.timeline__tooltip')).toBeNull();
  });

  it('hides the details once the pointer leaves', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();
    await pressKey(fixture, 'ArrowRight');

    element(fixture)
      .querySelector('.timeline__plot')!
      .dispatchEvent(new MouseEvent('pointerleave'));
    await fixture.whenStable();

    expect(element(fixture).querySelector('.timeline__tooltip')).toBeNull();
  });

  it('starts from the last day when moving left first', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();

    await pressKey(fixture, 'ArrowLeft');

    expect(element(fixture).querySelector('.timeline__tooltip-date')?.textContent.trim()).toBe(
      'Thu, November 19',
    );
  });

  it('stays on the first and last day at the edges', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();
    await pressKey(fixture, 'ArrowRight');
    await pressKey(fixture, 'ArrowLeft');
    const first: string | undefined = element(fixture)
      .querySelector('.timeline__tooltip-date')
      ?.textContent.trim();
    await pressKey(fixture, 'ArrowRight');
    await pressKey(fixture, 'ArrowRight');
    await pressKey(fixture, 'ArrowRight');
    await pressKey(fixture, 'ArrowRight');

    expect(first).toBe('Tue, November 17');
    expect(element(fixture).querySelector('.timeline__tooltip-date')?.textContent.trim()).toBe(
      'Thu, November 19',
    );
  });

  it('ignores other keys', async () => {
    const fixture: ComponentFixture<PlaysTimelineChartComponent> = await createFixture();

    await pressKey(fixture, 'Enter');

    expect(element(fixture).querySelector('.timeline__tooltip')).toBeNull();
  });
});
