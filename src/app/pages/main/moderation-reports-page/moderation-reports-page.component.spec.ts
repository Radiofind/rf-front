import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { ModerationReportsPageComponent } from './moderation-reports-page.component';
import { ModalService } from '../../../shared/services/modal-service/modal.service';
import { ModerationReportsPageActions } from '../../../store/ui/moderation-reports-page.actions';
import { moderationReportsFeature } from '../../../store/moderation-reports/moderation-reports.feature';
import { TrackReportReasonEnum } from '../../../core/enums/track-report-reason.enum';
import { TrackReportStatusEnum } from '../../../core/enums/track-report-status.enum';
import { TrackStatusEnum } from '../../../core/enums/track-status.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { IModerationReport } from '../../../core/models/moderation.model';

describe('ModerationReportsPageComponent', () => {
  const report: IModerationReport = {
    id: 5,
    track: {
      id: 42,
      title: 'Neon Pulse',
      artistName: 'Kairo',
      coverUrl: null,
      status: TrackStatusEnum.APPROVED,
    },
    reporterName: 'Ada L.',
    reporterPublicId: '6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    reason: TrackReportReasonEnum.SPAM,
    comment: null,
    status: TrackReportStatusEnum.OPEN,
    createdAt: '2026-12-01T09:00:00Z',
    closedAt: null,
  };

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    vi.restoreAllMocks();
  });

  const createFixture = async (state: {
    reports: readonly IModerationReport[] | null;
    status?: TrackReportStatusEnum;
    hasLoadFailed?: boolean;
    confirmed?: boolean;
  }): Promise<{
    fixture: ComponentFixture<ModerationReportsPageComponent>;
    confirm: ReturnType<typeof vi.fn>;
  }> => {
    const confirm: ReturnType<typeof vi.fn> = vi.fn().mockReturnValue(of(state.confirmed ?? false));
    await TestBed.configureTestingModule({
      imports: [ModerationReportsPageComponent],
      providers: [
        provideRouter([]),
        { provide: ModalService, useValue: { confirm: confirm } },
        provideMockStore({
          selectors: [
            { selector: moderationReportsFeature.selectReports, value: state.reports },
            {
              selector: moderationReportsFeature.selectStatus,
              value: state.status ?? TrackReportStatusEnum.OPEN,
            },
            { selector: moderationReportsFeature.selectPage, value: 0 },
            { selector: moderationReportsFeature.selectPageSize, value: 10 },
            { selector: moderationReportsFeature.selectTotalElements, value: 12 },
            { selector: moderationReportsFeature.selectTotalPages, value: 2 },
            { selector: moderationReportsFeature.selectVisiblePages, value: [0, 1] },
            { selector: moderationReportsFeature.selectRangeStart, value: 1 },
            { selector: moderationReportsFeature.selectRangeEnd, value: 10 },
            { selector: moderationReportsFeature.selectIsLoading, value: false },
            {
              selector: moderationReportsFeature.selectHasLoadFailed,
              value: state.hasLoadFailed ?? false,
            },
          ],
        }),
      ],
    }).compileComponents();
    const fixture: ComponentFixture<ModerationReportsPageComponent> = TestBed.createComponent(
      ModerationReportsPageComponent,
    );
    await fixture.whenStable();

    return { fixture: fixture, confirm: confirm };
  };

  const element = (fixture: ComponentFixture<ModerationReportsPageComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('asks for the reports when it opens', async () => {
    const dispatch = vi.spyOn(MockStore.prototype, 'dispatch');

    await createFixture({ reports: null });

    expect(dispatch).toHaveBeenCalledWith(ModerationReportsPageActions.opened());
  });

  it('shows a loading skeleton before the first page arrives', async () => {
    const { fixture } = await createFixture({ reports: null });

    expect(element(fixture).querySelector('app-tracks-skeleton')).not.toBeNull();
  });

  it('lists the reports with their pages', async () => {
    const { fixture } = await createFixture({ reports: [report] });

    expect(element(fixture).querySelector('.reports-table__title')?.textContent.trim()).toBe(
      'Neon Pulse',
    );
    expect(element(fixture).querySelector('.tracks-pagination__range')?.textContent.trim()).toBe(
      'Showing 1–10 of 12',
    );
  });

  it('switches to the chosen tab', async () => {
    const { fixture } = await createFixture({ reports: [report] });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelectorAll<HTMLButtonElement>('.reports__tab')[2]!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      ModerationReportsPageActions.statusSelected({ status: TrackReportStatusEnum.DISMISSED }),
    );
  });

  it('does not reload when the open tab is chosen again', async () => {
    const { fixture } = await createFixture({ reports: [report] });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelectorAll<HTMLButtonElement>('.reports__tab')[0]!.click();

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('opens the chosen page of reports', async () => {
    const { fixture } = await createFixture({ reports: [report] });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('[aria-label="Page 2"]')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      ModerationReportsPageActions.pageSelected({ page: 1 }),
    );
  });

  it('asks for confirmation in a dialog with a title and an icon like every other dialog', async () => {
    const { fixture, confirm } = await createFixture({ reports: [report] });

    element(fixture).querySelector<HTMLButtonElement>('button.reports-table__action')!.click();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ messageParams: { title: 'Neon Pulse' } }),
      {
        title: 'moderationReports.dismissTitle',
        iconClass: 'bx bx-x-circle',
      },
    );
  });

  it('dismisses the report once the moderator confirms', async () => {
    const { fixture } = await createFixture({ reports: [report], confirmed: true });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('button.reports-table__action')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      ModerationReportsPageActions.dismissConfirmed({ reportId: 5 }),
    );
  });

  it('keeps the report when the moderator cancels', async () => {
    const { fixture } = await createFixture({ reports: [report] });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('button.reports-table__action')!.click();

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('offers to retry when the reports could not be loaded', async () => {
    const { fixture } = await createFixture({ reports: null, hasLoadFailed: true });
    const dispatch = vi.spyOn(TestBed.inject(MockStore), 'dispatch');

    element(fixture).querySelector<HTMLButtonElement>('[role="alert"] button')!.click();

    expect(dispatch).toHaveBeenCalledExactlyOnceWith(ModerationReportsPageActions.retryClicked());
  });

  it.each([
    [TrackReportStatusEnum.OPEN, 'No open reports'],
    [TrackReportStatusEnum.RESOLVED, 'Nothing here yet'],
  ])('tells when there are no %s reports', async (status: TrackReportStatusEnum, title: string) => {
    const { fixture } = await createFixture({ reports: [], status: status });

    expect(element(fixture).querySelector('.empty__title')?.textContent.trim()).toBe(title);
  });
});
