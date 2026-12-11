import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { FollowersEmptyStateComponent } from './followers-empty-state.component';
import { FollowersEmptyStateEnum } from '../../../enums/followers-empty-state.enum';

import type { ComponentFixture } from '@angular/core/testing';

describe('FollowersEmptyStateComponent', () => {
  const createFixture = async (
    kind: FollowersEmptyStateEnum,
    search: string = '',
  ): Promise<ComponentFixture<FollowersEmptyStateComponent>> => {
    await TestBed.configureTestingModule({
      imports: [FollowersEmptyStateComponent],
    }).compileComponents();
    const fixture: ComponentFixture<FollowersEmptyStateComponent> = TestBed.createComponent(
      FollowersEmptyStateComponent,
    );
    fixture.componentRef.setInput('kind', kind);
    fixture.componentRef.setInput('search', search);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<FollowersEmptyStateComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('explains to an artist without followers how to get them', async () => {
    const fixture: ComponentFixture<FollowersEmptyStateComponent> = await createFixture(
      FollowersEmptyStateEnum.NO_FOLLOWERS,
    );

    const steps: string[] = Array.from(
      element(fixture).querySelectorAll('.no-followers__step-title'),
      (step: Element) => step.textContent.trim(),
    );

    expect(element(fixture).querySelector('.no-followers__title')?.textContent.trim()).toBe(
      'No followers yet',
    );
    expect(steps).toEqual(['Publish', 'Share', 'Grow']);
  });

  it('names the search that found nobody and offers to clear it', async () => {
    const fixture: ComponentFixture<FollowersEmptyStateComponent> = await createFixture(
      FollowersEmptyStateEnum.NO_SEARCH_MATCH,
      ' nova ',
    );
    const resetClicked = vi.fn();
    fixture.componentInstance.resetClicked.subscribe(resetClicked);

    element(fixture).querySelector<HTMLButtonElement>('.no-match__action')?.click();

    expect(element(fixture).textContent).toContain('Nothing found for "nova"');
    expect(resetClicked).toHaveBeenCalledOnce();
  });

  it('offers a retry when the followers could not be loaded', async () => {
    const fixture: ComponentFixture<FollowersEmptyStateComponent> = await createFixture(
      FollowersEmptyStateEnum.LOAD_FAILED,
    );
    const retryClicked = vi.fn();
    fixture.componentInstance.retryClicked.subscribe(retryClicked);

    element(fixture).querySelector<HTMLButtonElement>('.no-match__action')?.click();

    expect(element(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'We could not load your followers',
    );
    expect(retryClicked).toHaveBeenCalledOnce();
  });
});
