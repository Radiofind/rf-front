import { Constants } from '../../core/constants/constants';

import type { ITrack } from '../../core/models/track.model';

export function withSavedLike(track: ITrack, trackId: number, liked: boolean): ITrack {
  if (track.id !== trackId || track.liked === liked) {
    return track;
  }

  return {
    ...track,
    liked: liked,
    likesCount: Math.max(
      track.likesCount + (liked ? Constants.ONE : -Constants.ONE),
      Constants.ZERO,
    ),
  };
}
