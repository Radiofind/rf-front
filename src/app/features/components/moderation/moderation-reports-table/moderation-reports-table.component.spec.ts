import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ModerationReportsTableComponent } from './moderation-reports-table.component';
import { TrackReportReasonEnum } from '../../../../core/enums/track-report-reason.enum';
import { TrackReportStatusEnum } from '../../../../core/enums/track-report-status.enum';
import { TrackStatusEnum } from '../../../../core/enums/track-status.enum';

import type { ComponentFixture } from '@angular/core/testing';
import type { Mock } from 'vitest';
import type { IModerationReport } from '../../../../core/models/moderation.model';

describe('ModerationReportsTableComponent', () => {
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
    reason: TrackReportReasonEnum.MISLEADING_INFORMATION,
    comment: 'That is a cover of another band',
    status: TrackReportStatusEnum.OPEN,
    createdAt: '2026-12-01T09:00:00Z',
    closedAt: null,
  };

  const createFixture = async (
    reports: readonly IModerationReport[],
  ): Promise<ComponentFixture<ModerationReportsTableComponent>> => {
    await TestBed.configureTestingModule({
      imports: [ModerationReportsTableComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture: ComponentFixture<ModerationReportsTableComponent> = TestBed.createComponent(
      ModerationReportsTableComponent,
    );
    fixture.componentRef.setInput('reports', reports);
    await fixture.whenStable();

    return fixture;
  };

  const element = (fixture: ComponentFixture<ModerationReportsTableComponent>): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  it('shows the reported track, the reason in words and the comment of the listener', async () => {
    const fixture: ComponentFixture<ModerationReportsTableComponent> = await createFixture([
      report,
    ]);

    expect(element(fixture).querySelector('.reports-table__title')?.textContent.trim()).toBe(
      'Neon Pulse',
    );
    expect(element(fixture).querySelector('.reports-table__reason')?.textContent.trim()).toBe(
      'Wrong title, artist or genre',
    );
    expect(element(fixture).querySelector('.reports-table__comment')?.textContent.trim()).toBe(
      'That is a cover of another band',
    );
  });

  it('links the reporter to their profile', async () => {
    const fixture: ComponentFixture<ModerationReportsTableComponent> = await createFixture([
      report,
    ]);

    expect(element(fixture).querySelector('.reports-table__link')?.getAttribute('href')).toBe(
      '/users/6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f',
    );
  });

  it('opens the review of the reported track in the track management', async () => {
    const fixture: ComponentFixture<ModerationReportsTableComponent> = await createFixture([
      report,
    ]);

    expect(element(fixture).querySelector('a.reports-table__action')?.getAttribute('href')).toBe(
      '/track-management?trackId=42',
    );
  });

  it('offers to dismiss an open report', async () => {
    const fixture: ComponentFixture<ModerationReportsTableComponent> = await createFixture([
      report,
    ]);
    const dismissed: Mock<(report: IModerationReport) => void> = vi.fn();
    fixture.componentInstance.dismissClicked.subscribe(dismissed);

    element(fixture).querySelector<HTMLButtonElement>('button.reports-table__action')!.click();

    expect(dismissed).toHaveBeenCalledExactlyOnceWith(report);
  });

  it('shows when a closed report was closed and offers no dismissal', async () => {
    const fixture: ComponentFixture<ModerationReportsTableComponent> = await createFixture([
      {
        ...report,
        comment: null,
        status: TrackReportStatusEnum.RESOLVED,
        closedAt: '2026-12-02T09:00:00Z',
      },
    ]);

    expect(element(fixture).querySelector('button.reports-table__action')).toBeNull();
    expect(element(fixture).querySelector('.reports-table__comment')).toBeNull();
    expect(element(fixture).querySelector('.reports-table__cell--date')?.textContent).toContain(
      'Closed',
    );
  });
});
