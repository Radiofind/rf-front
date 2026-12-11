import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Constants } from '../../../../core/constants/constants';
import { Links } from '../../../../core/constants/links';
import { TrackReportStatusEnum } from '../../../../core/enums/track-report-status.enum';
import { REPORT_REASON_LABELS } from '../../../constants/moderation.constant';
import { DateTimePipe } from '../../../../shared/pipes/date-time/date-time.pipe';
import { TranslatePipe } from '../../../../shared/pipes/translate/translate.pipe';
import { SvgIconComponent } from '../../../../shared/components/svg-icon/svg-icon.component';

import type { InputSignal, OutputEmitterRef } from '@angular/core';
import type { Params } from '@angular/router';
import type { TrackReportReasonEnum } from '../../../../core/enums/track-report-reason.enum';
import type { IModerationReport } from '../../../../core/models/moderation.model';
import type { TranslationKey } from '../../../../core/types/translation.type';

@Component({
  selector: 'app-moderation-reports-table',
  templateUrl: './moderation-reports-table.component.html',
  styleUrl: './moderation-reports-table.component.scss',
  imports: [SvgIconComponent, RouterLink, DateTimePipe, TranslatePipe],
})
export class ModerationReportsTableComponent {
  public readonly reports: InputSignal<readonly IModerationReport[]> =
    input.required<readonly IModerationReport[]>();

  public readonly isLoading: InputSignal<boolean> = input<boolean>(false);

  public readonly dismissClicked: OutputEmitterRef<IModerationReport> = output<IModerationReport>();

  protected readonly trackManagementLink: string = `/${Links.TRACK_MANAGEMENT_URL}`;

  protected readonly openStatus: TrackReportStatusEnum = TrackReportStatusEnum.OPEN;

  protected reasonLabel(reason: TrackReportReasonEnum): TranslationKey {
    return REPORT_REASON_LABELS[reason];
  }

  protected reviewParams(report: IModerationReport): Params {
    return { [Constants.TRACK_ID_QUERY_PARAM]: report.track.id };
  }

  protected reporterLink(report: IModerationReport): string {
    return Links.userProfileUrl(report.reporterPublicId);
  }
}
