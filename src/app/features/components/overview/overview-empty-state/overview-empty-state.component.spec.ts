import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { OverviewEmptyStateComponent } from './overview-empty-state.component';
import { OverviewEmptyStateEnum } from '../../../enums/overview-empty-state.enum';

import type { ComponentFixture } from '@angular/core/testing';

describe('OverviewEmptyStateComponent', () => {
  const createFixture = async (
    kind: OverviewEmptyStateEnum,
    search: string = '',
  ): Promise<ComponentFixture<OverviewEmptyStateComponent>> => {
    await TestBed.configureTestingModule({
      imports: [OverviewEmptyStateComponent],
    }).compileComponents();
    const fixture: ComponentFixture<OverviewEmptyStateComponent> = TestBed.createComponent(
      OverviewEmptyStateComponent,
    );
    fixture.componentRef.setInput('kind', kind);
    fixture.componentRef.setInput('search', search);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<OverviewEmptyStateComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('explains that nothing is published yet and offers no action', async () => {
    const fixture: ComponentFixture<OverviewEmptyStateComponent> = await createFixture(
      OverviewEmptyStateEnum.EMPTY_CATALOG,
    );

    expect(element(fixture).textContent).toContain('No tracks are published yet');
    expect(element(fixture).querySelector('.no-match__action')).toBeNull();
  });

  it('names the search that found nothing and offers to clear it', async () => {
    const fixture: ComponentFixture<OverviewEmptyStateComponent> = await createFixture(
      OverviewEmptyStateEnum.NO_SEARCH_MATCH,
      ' neon ',
    );
    const resetClicked = vi.fn();
    fixture.componentInstance.resetClicked.subscribe(resetClicked);

    element(fixture).querySelector<HTMLButtonElement>('.no-match__action')?.click();

    expect(element(fixture).textContent).toContain('Nothing found for "neon"');
    expect(resetClicked).toHaveBeenCalledOnce();
  });

  it('offers a retry when the tracks could not be loaded', async () => {
    const fixture: ComponentFixture<OverviewEmptyStateComponent> = await createFixture(
      OverviewEmptyStateEnum.LOAD_FAILED,
    );
    const retryClicked = vi.fn();
    fixture.componentInstance.retryClicked.subscribe(retryClicked);

    element(fixture).querySelector<HTMLButtonElement>('.no-match__action')?.click();

    expect(element(fixture).textContent).toContain('We could not load the tracks');
    expect(retryClicked).toHaveBeenCalledOnce();
  });
});
