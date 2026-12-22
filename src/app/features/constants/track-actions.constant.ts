import { TrackActionEnum } from '../../core/enums/track-action.enum';

import type { ITrack } from '../../core/models/track.model';

export function withoutForbiddenDownload(
  track: ITrack,
  actions: readonly TrackActionEnum[],
): readonly TrackActionEnum[] {
  if (track.downloadable) {
    return actions;
  }

  return actions.filter((action: TrackActionEnum) => action !== TrackActionEnum.DOWNLOAD);
}
