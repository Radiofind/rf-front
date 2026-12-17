import type { IAuthEndpoints } from '../models/auth.model';
import type { IAdminEndpoints } from '../models/moderation.model';
import type { ISupportEndpoints } from '../models/support.model';
import type { ITrackEndpoints } from '../models/track.model';
import type { IUserEndpoints } from '../models/user.model';

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class EndpointConstants {
  public static readonly AUTH_ENDPOINTS: IAuthEndpoints = {
    auth: '/auth',
    register: '/register',
    login: '/login',
    twoFactorAuth: '/verify-2fa',
    resendTwoFactorAuth: '/resend-2fa',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password',
    validateResetToken: '/validate-reset-token',
    verifyBackupCode: '/verify-backup-code',
  };

  public static readonly USER_ENDPOINTS: IUserEndpoints = {
    users: '/users',
    me: '/me',
    profile: '/profile',
    avatar: '/avatar',
    settings: '/settings',
    general: '/general',
    activities: '/activities',
    notifications: '/notifications',
    unreadCount: '/unread-count',
    readAll: '/read-all',
    tracks: '/tracks',
    library: '/library',
    statistics: '/statistics',
    security: '/security',
    twoFactor: '/two-factor',
    backupCodes: '/backup-codes',
    enrollment: '/enrollment',
    confirm: '/confirm',
    follow: '/follow',
    followers: '/followers',
    onboarding: '/onboarding',
  };

  public static readonly TRACK_ENDPOINTS: ITrackEndpoints = {
    tracks: '/tracks',
    plays: '/plays',
    downloads: '/downloads',
    like: '/like',
    cancelSubmission: '/cancel-submission',
    submit: '/submit',
    statistics: '/statistics',
    schedule: '/schedule',
    scheduleChangeRequests: '/schedule-change-requests',
    rejection: '/rejection',
    reports: '/reports',
    details: '/details',
  };

  public static readonly ADMIN_ENDPOINTS: IAdminEndpoints = {
    admin: '/admin',
    tracks: '/tracks',
    overview: '/overview',
    approve: '/approve',
    reject: '/reject',
    reports: '/reports',
    dismiss: '/dismiss',
  };

  public static readonly SUPPORT_ENDPOINTS: ISupportEndpoints = {
    support: '/support',
    messages: '/messages',
  };
}
