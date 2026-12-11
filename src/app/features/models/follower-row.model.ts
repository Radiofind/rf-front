import type { IFollower } from '../../core/models/follower.model';

export interface IFollowerRow extends IFollower {
  position: number;
  avatarSrc: string | null;
  isFollowPending: boolean;
}
