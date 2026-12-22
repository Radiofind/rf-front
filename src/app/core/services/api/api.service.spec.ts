import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { ApiService } from './api.service';
import { EndpointConstants } from '../../constants/endpoints.constants';
import { SKIP_GLOBAL_LOADER } from '../../tokens/loader/loader.token';
import { environment } from '../../../../environments/environment';
import { Constants } from '../../constants/constants';
import { StatisticsPeriodEnum } from '../../enums/statistics-period.enum';
import { ModerationTrackSortEnum } from '../../enums/moderation-track-sort.enum';
import { SortDirectionEnum } from '../../enums/sort-direction.enum';
import { RejectionReasonEnum } from '../../enums/rejection-reason.enum';
import { TrackReportStatusEnum } from '../../enums/track-report-status.enum';
import { OwnTracksSortEnum } from '../../enums/own-tracks-sort.enum';
import { LibrarySortEnum } from '../../enums/library-sort.enum';
import { FollowersSortEnum } from '../../enums/followers-sort.enum';
import { CatalogSortEnum } from '../../enums/catalog-sort.enum';
import { TwoFactorMethodEnum } from '../../enums/two-factor-method.enum';
import { TrackReportReasonEnum } from '../../enums/track-report-reason.enum';

import type { TestRequest } from '@angular/common/http/testing';
import type { IAuthResponse, ITwoFactorResponse } from '../../models/auth.model';
import type { IRegisterData } from '../../../features/models/auth-content.model';
import type {
  IAvatarResponse,
  ICurrentUser,
  ISocialLinksData,
  IUpdatedProfileData,
  IUpdateProfileData,
  IUserProfileData,
} from '../../models/user.model';
import type { IGeneralSettings } from '../../models/settings.model';
import type { ITrack, IUploadTrackData } from '../../models/track.model';
import type { IUnreadNotifications } from '../../models/notification.model';

describe('ApiService', () => {
  const api: string = `${environment.apiUrl}${EndpointConstants.AUTH_ENDPOINTS.auth}`;

  const userApi: string = `${environment.apiUrl}${EndpointConstants.USER_ENDPOINTS.users}`;

  const currentUserApi: string = `${userApi}${EndpointConstants.USER_ENDPOINTS.me}`;

  const profileUrl: string = `${currentUserApi}${EndpointConstants.USER_ENDPOINTS.profile}`;

  const avatarUrl: string = `${currentUserApi}${EndpointConstants.USER_ENDPOINTS.avatar}`;

  const generalSettingsUrl: string = '/api/users/me/settings/general';

  const generalSettings: IGeneralSettings = {
    language: 'DE',
    radioMode: false,
    profileVisibility: 'ONLY_ME',
    allowDownloads: true,
    audioQuality: 'NORMAL',
    accentColor: 'OCEAN',
  };

  const socialLinks: ISocialLinksData = {
    telegram: 'https://t.me/countess',
    instagram: null,
    youtube: null,
    facebook: null,
    spotify: null,
    appleMusic: null,
    soundcloud: null,
    bandcamp: null,
    icloud: null,
    tiktok: null,
  };

  const profileData: IUserProfileData = {
    name: 'Ada',
    surname: 'Lovelace',
    email: 'ada@example.com',
    recoveryEmail: null,
    dateOfBirth: '1994-03-07',
    accountType: null,
    artistType: 'ARTIST',
    artistName: 'Countess',
    description: 'Analytical engine enthusiast',
    shortDescription: 'Engine enthusiast',
    socialLinks: socialLinks,
    mainGenres: ['ELECTRONIC'],
    additionalGenres: [],
    registeredAt: '2026-01-15T10:00:00Z',
    uploadsCount: 0,
    followersCount: 0,
    likesCount: 0,
    avatarUrl: '/api/users/me/avatar',
  };

  const updateData: IUpdateProfileData = {
    name: 'Grace',
    surname: 'Hopper',
    email: 'grace@example.com',
    recoveryEmail: 'backup@example.com',
    artistType: 'BAND',
    artistName: 'The Compilers',
    description: 'Debugging the charts',
    shortDescription: 'Debuggers',
    socialLinks: { ...socialLinks, spotify: 'https://open.spotify.com/artist/compilers' },
    mainGenres: ['ROCK'],
    additionalGenres: ['JAZZ'],
  };

  const registerData: IRegisterData = {
    name: 'Ada',
    surname: 'Lovelace',
    email: 'ada@example.com',
    dateOfBirth: '1994-03-07',
    password: 'Passw0rd!',
  };

  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('posts registration data and returns the auth response', () => {
    const response: IAuthResponse = { challengeId: null, requiresTwoFactor: false, token: 'jwt' };
    let received: IAuthResponse | undefined;

    service.register(registerData).subscribe((value) => {
      received = value;
    });

    const request: TestRequest = httpMock.expectOne(
      `${api}${EndpointConstants.AUTH_ENDPOINTS.register}`,
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBe(registerData);

    request.flush(response);

    expect(received).toEqual(response);
  });

  it('posts login data and returns the challenge', () => {
    const response: IAuthResponse = {
      challengeId: 'challenge',
      requiresTwoFactor: true,
      token: null,
    };
    let received: IAuthResponse | undefined;

    service.login({ email: 'ada@example.com', password: 'Passw0rd!' }).subscribe((value) => {
      received = value;
    });

    httpMock.expectOne(`${api}${EndpointConstants.AUTH_ENDPOINTS.login}`).flush(response);

    expect(received).toEqual(response);
  });

  it('posts the two-factor code and returns the issued token', () => {
    const response: ITwoFactorResponse = {
      token: 'jwt',
      requiresTwoFactor: false,
      challengeId: null,
    };

    let received: ITwoFactorResponse | undefined;

    service.twoFactorAuth({ challengeId: 'challenge', code: '123456' }).subscribe((value) => {
      received = value;
    });

    const request: TestRequest = httpMock.expectOne(
      `${api}${EndpointConstants.AUTH_ENDPOINTS.twoFactorAuth}`,
    );

    expect(request.request.body).toEqual({ challengeId: 'challenge', code: '123456' });

    request.flush(response);

    expect(received).toEqual(response);
  });

  it('skips the global loader when resending the two-factor code', () => {
    service.resendTwoFactorAuth({ challengeId: 'challenge' }).subscribe();

    const request: TestRequest = httpMock.expectOne(
      `${api}${EndpointConstants.AUTH_ENDPOINTS.resendTwoFactorAuth}`,
    );

    expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);

    request.flush({ challengeId: 'challenge', requiresTwoFactor: true, token: null });
  });

  it('posts the forgot-password request', () => {
    service.forgetPassword({ email: 'ada@example.com' }).subscribe();

    const request: TestRequest = httpMock.expectOne(
      `${api}${EndpointConstants.AUTH_ENDPOINTS.forgotPassword}`,
    );

    expect(request.request.body).toEqual({ email: 'ada@example.com' });

    request.flush({});
  });

  it('posts the reset token validation and returns its result', () => {
    let received: boolean | undefined;

    service.resetTokenValidation({ token: 'reset-token' }).subscribe((value) => {
      received = value.valid;
    });

    httpMock
      .expectOne(`${api}${EndpointConstants.AUTH_ENDPOINTS.validateResetToken}`)
      .flush({ valid: true });

    expect(received).toBe(true);
  });

  it('posts the new password', () => {
    service.resetPassword({ token: 'reset-token', newPassword: 'Passw0rd!' }).subscribe();

    const request: TestRequest = httpMock.expectOne(
      `${api}${EndpointConstants.AUTH_ENDPOINTS.resetPassword}`,
    );

    expect(request.request.body).toEqual({ token: 'reset-token', newPassword: 'Passw0rd!' });

    request.flush({});
  });

  it('reads the current user from the users endpoint', () => {
    const currentUser: ICurrentUser = {
      name: 'Ada',
      surname: 'Lovelace',
      email: 'ada@example.com',
      avatarUrl: null,
      accountType: null,
      onboardingCompleted: true,
    };

    let received: ICurrentUser | undefined;

    service.getCurrentUserData().subscribe((value) => {
      received = value;
    });

    const request: TestRequest = httpMock.expectOne(
      `${userApi}${EndpointConstants.USER_ENDPOINTS.me}`,
    );

    expect(request.request.method).toBe('GET');
    expect(request.request.body).toBeNull();
    expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(false);

    request.flush(currentUser);

    expect(received).toEqual(currentUser);
  });

  it('surfaces an unauthorised current user request to the caller', () => {
    let errorStatus: number | undefined;

    service.getCurrentUserData().subscribe({
      error: (error: { status: number }) => {
        errorStatus = error.status;
      },
    });

    httpMock
      .expectOne(`${userApi}${EndpointConstants.USER_ENDPOINTS.me}`)
      .flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(errorStatus).toBe(401);
  });

  it('builds the current user url without stray whitespace', () => {
    service.getCurrentUserData().subscribe();

    const request: TestRequest = httpMock.expectOne(currentUserApi);

    expect(request.request.url).toBe(currentUserApi);
    expect(request.request.url).not.toMatch(/\s/);

    request.flush({ name: 'Ada', surname: 'Lovelace', email: 'ada@example.com' });
  });

  describe('profile', () => {
    it('reads the profile of the current user', () => {
      let received: IUserProfileData | undefined;

      service.getUserProfileData().subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne(profileUrl);

      expect(request.request.method).toBe('GET');
      expect(request.request.url).not.toMatch(/\s/);
      expect(request.request.body).toBeNull();
      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(false);

      request.flush(profileData);

      expect(received).toEqual(profileData);
    });

    it('passes nullable profile fields through as null', () => {
      const emptyProfile: IUserProfileData = {
        ...profileData,
        artistType: null,
        artistName: null,
        description: null,
        shortDescription: null,
        socialLinks: null,
        avatarUrl: null,
      };
      let received: IUserProfileData | undefined;

      service.getUserProfileData().subscribe((value) => {
        received = value;
      });

      httpMock.expectOne(profileUrl).flush(emptyProfile);

      expect(received).toEqual(emptyProfile);
    });

    it('surfaces profile errors to the caller', () => {
      let errorStatus: number | undefined;

      service.getUserProfileData().subscribe({
        error: (error: { status: number }) => {
          errorStatus = error.status;
        },
      });

      httpMock
        .expectOne(profileUrl)
        .flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

      expect(errorStatus).toBe(401);
    });
  });

  describe('profile update', () => {
    const updatedProfile: IUpdatedProfileData = {
      profile: { ...profileData, ...updateData },
      emailChanged: true,
      requiresReauthentication: true,
    };

    it('replaces the profile with a PUT of the full update payload', () => {
      let received: IUpdatedProfileData | undefined;

      service.updateUserProfileData(updateData).subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne(profileUrl);

      expect(request.request.method).toBe('PUT');
      expect(request.request.url).not.toMatch(/\s/);
      expect(request.request.body).toBe(updateData);

      request.flush(updatedProfile);

      expect(received).toEqual(updatedProfile);
    });

    it('keeps the global loader while the profile is being saved', () => {
      service.updateUserProfileData(updateData).subscribe();

      const request: TestRequest = httpMock.expectOne(profileUrl);

      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(false);

      request.flush(updatedProfile);
    });

    it('passes the email change flags through untouched', () => {
      const unchanged: IUpdatedProfileData = {
        ...updatedProfile,
        emailChanged: false,
        requiresReauthentication: false,
      };
      let received: IUpdatedProfileData | undefined;

      service.updateUserProfileData(updateData).subscribe((value) => {
        received = value;
      });

      httpMock.expectOne(profileUrl).flush(unchanged);

      expect(received?.emailChanged).toBe(false);
      expect(received?.requiresReauthentication).toBe(false);
    });

    it.each([
      [400, 'Bad Request'],
      [409, 'Conflict'],
    ])('surfaces a %i rejection to the caller', (status, statusText) => {
      let errorStatus: number | undefined;

      service.updateUserProfileData(updateData).subscribe({
        error: (error: { status: number }) => {
          errorStatus = error.status;
        },
      });

      httpMock.expectOne(profileUrl).flush({ message: statusText }, { status, statusText });

      expect(errorStatus).toBe(status);
    });
  });

  describe('avatar', () => {
    const file: File = new File(['avatar-bytes'], 'avatar.png', { type: 'image/png' });

    it('uploads the avatar as multipart form data under the file key', () => {
      const response: IAvatarResponse = { avatarUrl: '/api/users/me/avatar' };
      let received: IAvatarResponse | undefined;

      service.uploadNewAvatar(file).subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne(avatarUrl);

      expect(request.request.method).toBe('POST');
      expect(request.request.url).not.toMatch(/\s/);
      expect(request.request.body).toBeInstanceOf(FormData);

      const body: FormData = request.request.body as FormData;

      expect(body.get(Constants.FILE_FORM_DATA)).toBeInstanceOf(File);
      expect((body.get(Constants.FILE_FORM_DATA) as File).name).toBe('avatar.png');
      expect([...body.keys()]).toEqual([Constants.FILE_FORM_DATA]);

      request.flush(response);

      expect(received).toEqual(response);
    });

    it('does not force a content type so the browser can set the multipart boundary', () => {
      service.uploadNewAvatar(file).subscribe();

      const request: TestRequest = httpMock.expectOne(avatarUrl);

      expect(request.request.headers.has('Content-Type')).toBe(false);

      request.flush({ avatarUrl: '/api/users/me/avatar' });
    });

    it('surfaces a rejected upload to the caller', () => {
      let errorStatus: number | undefined;

      service.uploadNewAvatar(file).subscribe({
        error: (error: { status: number }) => {
          errorStatus = error.status;
        },
      });

      httpMock
        .expectOne(avatarUrl)
        .flush({ message: 'Payload Too Large' }, { status: 413, statusText: 'Payload Too Large' });

      expect(errorStatus).toBe(413);
    });

    it('downloads the current avatar as a blob', () => {
      const blob: Blob = new Blob(['avatar-bytes'], { type: 'image/png' });
      let received: Blob | undefined;

      service.getCurrentAvatar().subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne(avatarUrl);

      expect(request.request.method).toBe('GET');
      expect(request.request.responseType).toBe('blob');

      request.flush(blob);

      expect(received).toBe(blob);
    });

    it('surfaces a missing avatar to the caller', () => {
      let errorStatus: number | undefined;

      service.getCurrentAvatar().subscribe({
        error: (error: { status: number }) => {
          errorStatus = error.status;
        },
      });

      httpMock.expectOne(avatarUrl).flush(new Blob(), { status: 404, statusText: 'Not Found' });

      expect(errorStatus).toBe(404);
    });

    it('deletes the current avatar', () => {
      let completed: boolean = false;

      service.deleteAvatar().subscribe({
        complete: () => {
          completed = true;
        },
      });

      const request: TestRequest = httpMock.expectOne(avatarUrl);

      expect(request.request.method).toBe('DELETE');
      expect(request.request.body).toBeNull();

      request.flush(null, { status: 204, statusText: 'No Content' });

      expect(completed).toBe(true);
    });
  });

  it('surfaces server errors to the caller', () => {
    let errorStatus: number | undefined;

    service.login({ email: 'ada@example.com', password: 'wrong' }).subscribe({
      error: (error: { status: number }) => {
        errorStatus = error.status;
      },
    });

    httpMock
      .expectOne(`${api}${EndpointConstants.AUTH_ENDPOINTS.login}`)
      .flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(errorStatus).toBe(401);
  });

  describe('general settings', () => {
    it('reads the general settings of the current user', () => {
      let received: IGeneralSettings | undefined;

      service.getGeneralSettings().subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne(generalSettingsUrl);

      expect(request.request.method).toBe('GET');

      request.flush(generalSettings);

      expect(received).toEqual(generalSettings);
    });

    it('replaces the general settings with a PUT of the full settings object', () => {
      let received: IGeneralSettings | undefined;

      service.updateGeneralSettings(generalSettings).subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne(generalSettingsUrl);

      expect(request.request.method).toBe('PUT');
      expect(request.request.body).toEqual(generalSettings);

      request.flush(generalSettings);

      expect(received).toEqual(generalSettings);
    });

    it('saves settings in the background without the global loader', () => {
      service.updateGeneralSettings(generalSettings).subscribe();

      const request: TestRequest = httpMock.expectOne(generalSettingsUrl);

      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);

      request.flush(generalSettings);
    });

    it('keeps the global loader for the initial settings request', () => {
      service.getGeneralSettings().subscribe();

      const request: TestRequest = httpMock.expectOne(generalSettingsUrl);

      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(false);

      request.flush(generalSettings);
    });

    it('surfaces a rejected update to the caller', () => {
      let errorStatus: number | undefined;

      service.updateGeneralSettings(generalSettings).subscribe({
        error: (error: { status: number }) => {
          errorStatus = error.status;
        },
      });

      httpMock
        .expectOne(generalSettingsUrl)
        .flush({ message: 'Bad Request' }, { status: 400, statusText: 'Bad Request' });

      expect(errorStatus).toBe(400);
    });
  });

  describe('tracks', () => {
    const tracksUrl: string = `${environment.apiUrl}${EndpointConstants.TRACK_ENDPOINTS.tracks}`;

    const audio: File = new File(['audio'], 'song.mp3');

    const trackData = (overrides: Partial<IUploadTrackData> = {}): IUploadTrackData => ({
      title: 'Midnight Dreams',
      genres: ['GRUNGE', 'INDIE_ROCK'],
      description: null,
      audio: audio,
      cover: null,
      ...overrides,
    });

    it('uploads only the given parts as multipart form data', () => {
      let received: ITrack | undefined;
      const track = { id: 42 } as ITrack;

      service.uploadTrack(trackData()).subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne(tracksUrl);
      const body: FormData = request.request.body as FormData;

      expect(request.request.method).toBe('POST');
      expect([...body.keys()]).toEqual([
        Constants.TITLE_FORM_DATA,
        Constants.GENRES_FORM_DATA,
        Constants.GENRES_FORM_DATA,
        Constants.AUDIO_FORM_DATA,
      ]);
      expect(body.getAll(Constants.GENRES_FORM_DATA)).toEqual(['GRUNGE', 'INDIE_ROCK']);
      expect(body.get(Constants.TITLE_FORM_DATA)).toBe('Midnight Dreams');
      expect((body.get(Constants.AUDIO_FORM_DATA) as File).name).toBe('song.mp3');

      request.flush(track);

      expect(received).toEqual(track);
    });

    it('adds the description and the cover when given', () => {
      const cover: File = new File(['image'], 'cover.png');

      service.uploadTrack(trackData({ description: 'Late night drive', cover: cover })).subscribe();

      const body: FormData = httpMock.expectOne(tracksUrl).request.body as FormData;

      expect(body.get(Constants.DESCRIPTION_FORM_DATA)).toBe('Late night drive');
      expect((body.get(Constants.COVER_FORM_DATA) as File).name).toBe('cover.png');
    });

    it('shows the global loader while a track uploads', () => {
      service.uploadTrack(trackData()).subscribe();

      const request: TestRequest = httpMock.expectOne(tracksUrl);

      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(false);
    });
  });

  describe('activities and notifications', () => {
    it('requests a page of activities', () => {
      service.getActivities(0, 5).subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/users/me/activities',
      );

      expect(request.request.params.get(Constants.PAGE_QUERY_PARAM)).toBe('0');
      expect(request.request.params.get(Constants.SIZE_QUERY_PARAM)).toBe('5');
    });

    it('requests a page of notifications in the background', () => {
      service.getNotifications(1, 20).subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/users/me/notifications',
      );

      expect(request.request.params.get(Constants.PAGE_QUERY_PARAM)).toBe('1');
      expect(request.request.params.get(Constants.SIZE_QUERY_PARAM)).toBe('20');
      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);
    });

    it('requests the unread count in the background', () => {
      let received: IUnreadNotifications | undefined;

      service.getUnreadNotifications().subscribe((value) => {
        received = value;
      });

      const request: TestRequest = httpMock.expectOne('/api/users/me/notifications/unread-count');
      request.flush({ count: 3 });

      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);
      expect(received).toEqual({ count: 3 });
    });

    it('marks every notification as read in the background', () => {
      service.markAllNotificationsAsRead().subscribe();

      const request: TestRequest = httpMock.expectOne('/api/users/me/notifications/read-all');

      expect(request.request.method).toBe('POST');
      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);
    });
  });

  describe('statistics', () => {
    it('requests the statistics of a period in the time zone of the viewer', () => {
      service
        .getStatistics({ period: StatisticsPeriodEnum.LAST_7_DAYS, zone: 'Europe/Zurich' })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/users/me/statistics',
      );

      expect(request.request.params.get(Constants.PERIOD_QUERY_PARAM)).toBe('LAST_7_DAYS');
      expect(request.request.params.get(Constants.ZONE_QUERY_PARAM)).toBe('Europe/Zurich');
      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);
    });

    it('records a track download in the background', () => {
      service.recordTrackDownload(42).subscribe();

      const request: TestRequest = httpMock.expectOne('/api/tracks/42/downloads');

      expect(request.request.method).toBe('POST');
      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);
    });
  });

  it('sends a support message', () => {
    service
      .sendSupportMessage({ subject: 'Upload stuck', message: 'My track stays in review' })
      .subscribe();

    const request: TestRequest = httpMock.expectOne('/api/support/messages');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      subject: 'Upload stuck',
      message: 'My track stays in review',
    });
  });

  describe('public profiles', () => {
    const userUrl: string = `${environment.apiUrl}/users/6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f`;

    it('reads the profile of another user by their public id', () => {
      service.getPublicProfile('6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f').subscribe();

      const request: TestRequest = httpMock.expectOne(`${userUrl}/profile`);

      expect(request.request.method).toBe('GET');

      request.flush({});
    });

    it('reads a page of published tracks', () => {
      service.getPublicTracks('6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f', 2, 10).subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === `${userUrl}/tracks`,
      );

      expect(request.request.params.get('page')).toBe('2');
      expect(request.request.params.get('size')).toBe('10');

      request.flush({ items: [], page: 2, size: 10, totalElements: 0, hasNext: false });
    });

    it('reads the avatar as a blob', () => {
      service.getPublicAvatar('6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f').subscribe();

      const request: TestRequest = httpMock.expectOne(`${userUrl}/avatar`);

      expect(request.request.responseType).toBe('blob');

      request.flush(new Blob());
    });

    it('follows with PUT and unfollows with DELETE', () => {
      service.followUser('6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f').subscribe();
      service.unfollowUser('6f1c2b4e-3d5a-4c8e-9b7f-1a2b3c4d5e6f').subscribe();

      const requests: TestRequest[] = httpMock.match(`${userUrl}/follow`);

      expect(requests.map((request: TestRequest) => request.request.method)).toEqual([
        'PUT',
        'DELETE',
      ]);

      requests.forEach((request: TestRequest) => {
        request.flush(null);
      });
    });

    it('keeps a crafted id inside its path segment', () => {
      service.getPublicProfile('../me').subscribe();

      httpMock.expectOne(`${environment.apiUrl}/users/..%2Fme/profile`).flush({});
    });
  });

  describe('moderation', () => {
    const adminTracksUrl: string = `${environment.apiUrl}/admin/tracks`;

    const adminReportsUrl: string = `${environment.apiUrl}/admin/reports`;

    it('asks for a moderation page with every filter that is set', () => {
      service
        .getModerationTracks({
          status: 'PENDING_REVIEW',
          search: 'neon',
          genre: 'SYNTHWAVE',
          sort: ModerationTrackSortEnum.UPLOADED,
          direction: SortDirectionEnum.ASC,
          page: 2,
          size: 10,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === adminTracksUrl,
      );

      expect(request.request.params.toString()).toBe(
        'page=2&size=10&sort=UPLOADED&direction=ASC&status=PENDING_REVIEW&search=neon&genre=SYNTHWAVE',
      );
      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);

      request.flush({ items: [], page: 2, size: 10, totalElements: 0, hasNext: false });
    });

    it('leaves out the filters that are not set', () => {
      service
        .getModerationTracks({
          status: null,
          search: '',
          genre: null,
          sort: ModerationTrackSortEnum.TITLE,
          direction: SortDirectionEnum.DESC,
          page: 0,
          size: 20,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === adminTracksUrl,
      );

      expect(request.request.params.toString()).toBe('page=0&size=20&sort=TITLE&direction=DESC');

      request.flush({ items: [], page: 0, size: 20, totalElements: 0, hasNext: false });
    });

    it('reads the moderation overview and the details of a track', () => {
      service.getModerationOverview().subscribe();
      service.getModerationTrackDetails(42).subscribe();

      httpMock.expectOne(`${adminTracksUrl}/overview`).flush({});
      httpMock.expectOne(`${adminTracksUrl}/42`).flush({});
    });

    it('posts an approval with its comment', () => {
      service.approveTrack(42, { comment: 'Great mix' }).subscribe();

      const request: TestRequest = httpMock.expectOne(`${adminTracksUrl}/42/approve`);

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({ comment: 'Great mix' });

      request.flush(null);
    });

    it('posts a rejection with its reason and comment', () => {
      service
        .rejectTrack(42, { reason: RejectionReasonEnum.COPYRIGHT, comment: 'Sample not cleared' })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(`${adminTracksUrl}/42/reject`);

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({
        reason: RejectionReasonEnum.COPYRIGHT,
        comment: 'Sample not cleared',
      });

      request.flush(null);
    });

    it('reads a page of reports in one status', () => {
      service.getModerationReports(TrackReportStatusEnum.DISMISSED, 1, 10).subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === adminReportsUrl,
      );

      expect(request.request.params.toString()).toBe('page=1&size=10&status=DISMISSED');

      request.flush({ items: [], page: 1, size: 10, totalElements: 0, hasNext: false });
    });

    it('dismisses a report', () => {
      service.dismissReport(5).subscribe();

      const request: TestRequest = httpMock.expectOne(`${adminReportsUrl}/5/dismiss`);

      expect(request.request.method).toBe('POST');

      request.flush(null);
    });
  });

  it('reads the details of the track playing in the player', () => {
    service.getListenerTrackDetails(42).subscribe();

    const request: TestRequest = httpMock.expectOne(`${environment.apiUrl}/tracks/42/details`);

    expect(request.request.method).toBe('GET');
    expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);

    request.flush({});
  });

  describe('account security', () => {
    it('verifies a backup code instead of the emailed code', () => {
      service.verifyBackupCode({ challengeId: 'challenge', code: 'abcde-fghjk' }).subscribe();

      const request: TestRequest = httpMock.expectOne('/api/auth/verify-backup-code');

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({ challengeId: 'challenge', code: 'abcde-fghjk' });

      request.flush({});
    });

    it('reads and saves the notification settings without the global loader for the save', () => {
      service.getNotificationSettings().subscribe();
      service
        .updateNotificationSettings({ trackUpdates: true, radioUpdates: false, likes: true })
        .subscribe();

      const requests: TestRequest[] = httpMock.match('/api/users/me/settings/notifications');

      expect(requests.map((request: TestRequest) => request.request.method)).toEqual([
        'GET',
        'PUT',
      ]);
      expect(requests[1]?.request.body).toEqual({
        trackUpdates: true,
        radioUpdates: false,
        likes: true,
      });
      expect(requests[1]?.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);

      requests.forEach((request: TestRequest) => {
        request.flush({});
      });
    });

    it('reads the security overview', () => {
      service.getSecurityOverview().subscribe();

      httpMock.expectOne('/api/users/me/security').flush({});
    });

    it('starts and confirms a change of the two-factor method', () => {
      service
        .startTwoFactorEnrollment({
          method: TwoFactorMethodEnum.AUTHENTICATOR,
          password: 'Passw0rd!',
        })
        .subscribe();
      service.confirmTwoFactorEnrollment({ code: '123456' }).subscribe();

      const start: TestRequest = httpMock.expectOne('/api/users/me/security/two-factor/enrollment');
      const confirm: TestRequest = httpMock.expectOne(
        '/api/users/me/security/two-factor/enrollment/confirm',
      );

      expect(start.request.body).toEqual({ method: 'AUTHENTICATOR', password: 'Passw0rd!' });
      expect(confirm.request.body).toEqual({ code: '123456' });

      start.flush({});
      confirm.flush({});
    });

    it('regenerates the backup codes after the password is confirmed', () => {
      service.regenerateBackupCodes({ password: 'Passw0rd!' }).subscribe();

      const request: TestRequest = httpMock.expectOne('/api/users/me/security/backup-codes');

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({ password: 'Passw0rd!' });

      request.flush({ codes: [] });
    });

    it('deletes the account with the confirming password in the body', () => {
      service.deleteAccount({ password: 'Passw0rd!' }).subscribe();

      const request: TestRequest = httpMock.expectOne('/api/users/me');

      expect(request.request.method).toBe('DELETE');
      expect(request.request.body).toEqual({ password: 'Passw0rd!' });

      request.flush(null);
    });
  });

  describe('own tracks and the library', () => {
    it('asks for own uploads with the status and search when they are set', () => {
      service
        .getOwnTracks({
          status: 'REJECTED',
          search: 'neon',
          sort: OwnTracksSortEnum.TITLE,
          direction: SortDirectionEnum.ASC,
          page: 1,
          size: 10,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/users/me/tracks',
      );

      expect(request.request.params.toString()).toBe(
        'page=1&size=10&sort=TITLE&direction=ASC&status=REJECTED&search=neon',
      );

      request.flush({ items: [], page: 1, size: 10, totalElements: 0, hasNext: false });
    });

    it('asks for own uploads without the filters that are not set', () => {
      service
        .getOwnTracks({
          status: null,
          search: '',
          sort: OwnTracksSortEnum.UPLOADED,
          direction: SortDirectionEnum.DESC,
          page: 0,
          size: 10,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/users/me/tracks',
      );

      expect(request.request.params.toString()).toBe('page=0&size=10&sort=UPLOADED&direction=DESC');

      request.flush({ items: [], page: 0, size: 10, totalElements: 0, hasNext: false });
    });

    it.each([
      ['neon', 'page=0&size=10&sort=ADDED&direction=DESC&search=neon'],
      ['', 'page=0&size=10&sort=ADDED&direction=DESC'],
    ])('asks for the library with the search %j', (search: string, params: string) => {
      service
        .getLibrary({
          search: search,
          sort: LibrarySortEnum.ADDED,
          direction: SortDirectionEnum.DESC,
          page: 0,
          size: 10,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/users/me/library',
      );

      expect(request.request.params.toString()).toBe(params);

      request.flush({ items: [], page: 0, size: 10, totalElements: 0, hasNext: false });
    });

    it.each([
      ['nova', 'page=2&size=20&sort=NAME&direction=ASC&search=nova'],
      ['', 'page=2&size=20&sort=NAME&direction=ASC'],
    ])('asks for the followers with the search %j', (search: string, params: string) => {
      service
        .getFollowers({
          search: search,
          sort: FollowersSortEnum.NAME,
          direction: SortDirectionEnum.ASC,
          page: 2,
          size: 20,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/users/me/followers',
      );

      expect(request.request.params.toString()).toBe(params);

      request.flush({ items: [], page: 2, size: 20, totalElements: 0, hasNext: false });
    });

    it.each([
      ['neon', 'page=1&size=20&sort=TITLE&direction=ASC&search=neon'],
      ['', 'page=1&size=20&sort=TITLE&direction=ASC'],
    ])('asks for the published tracks with the search %j', (search: string, params: string) => {
      service
        .getCatalog({
          search: search,
          sort: CatalogSortEnum.TITLE,
          direction: SortDirectionEnum.ASC,
          page: 1,
          size: 20,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        (candidate) => candidate.url === '/api/tracks',
      );

      expect(request.request.method).toBe('GET');
      expect(request.request.params.toString()).toBe(params);
      expect(request.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);

      request.flush({ items: [], page: 1, size: 20, totalElements: 0, hasNext: false });
    });

    it('reads the details of a library track', () => {
      service.getLibraryTrackDetails(42).subscribe();

      httpMock.expectOne('/api/users/me/library/42').flush({});
    });

    it('reports a track with its reason', () => {
      service.reportTrack(42, { reason: TrackReportReasonEnum.SPAM, comment: null }).subscribe();

      const request: TestRequest = httpMock.expectOne('/api/tracks/42/reports');

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({ reason: TrackReportReasonEnum.SPAM, comment: null });

      request.flush(null);
    });

    it('records a play and a download quietly', () => {
      service.recordTrackPlay(42).subscribe();
      service.recordTrackDownload(42).subscribe();

      const play: TestRequest = httpMock.expectOne('/api/tracks/42/plays');
      const download: TestRequest = httpMock.expectOne('/api/tracks/42/downloads');

      expect([play.request.method, download.request.method]).toEqual(['POST', 'POST']);
      expect(play.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);
      expect(download.request.context.get(SKIP_GLOBAL_LOADER)).toBe(true);

      play.flush(null);
      download.flush(null);
    });

    it('likes with PUT and removes the like with DELETE', () => {
      service.likeTrack(42).subscribe();
      service.unlikeTrack(42).subscribe();

      const requests: TestRequest[] = httpMock.match('/api/tracks/42/like');

      expect(requests.map((request: TestRequest) => request.request.method)).toEqual([
        'PUT',
        'DELETE',
      ]);

      requests.forEach((request: TestRequest) => {
        request.flush(null);
      });
    });

    it('reads, deletes and moves an own track through review', () => {
      service.getTrackDetails(42).subscribe();
      service.cancelTrackSubmission(42).subscribe();
      service.submitTrack(42).subscribe();
      service.deleteTrack(42).subscribe();

      const details: TestRequest[] = httpMock.match('/api/users/me/tracks/42');
      const cancel: TestRequest = httpMock.expectOne('/api/users/me/tracks/42/cancel-submission');
      const submit: TestRequest = httpMock.expectOne('/api/users/me/tracks/42/submit');

      expect(details.map((request: TestRequest) => request.request.method)).toEqual([
        'GET',
        'DELETE',
      ]);
      expect([cancel.request.method, submit.request.method]).toEqual(['POST', 'POST']);

      [...details, cancel, submit].forEach((request: TestRequest) => {
        request.flush(null);
      });
    });

    it('sends every edited field and the new cover as form data', () => {
      const cover: File = new File(['cover'], 'cover.png', { type: 'image/png' });

      service
        .editTrack(42, {
          title: 'Midnight Dreams',
          genres: ['AMBIENT', 'DEEP_HOUSE'],
          description: 'Late night',
          cover: cover,
          removeCover: false,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne('/api/users/me/tracks/42');
      const body: FormData = request.request.body as FormData;

      expect(request.request.method).toBe('PUT');
      expect(body.get('title')).toBe('Midnight Dreams');
      expect(body.getAll('genres')).toEqual(['AMBIENT', 'DEEP_HOUSE']);
      expect(body.get('description')).toBe('Late night');
      expect(body.get('removeCover')).toBe('false');
      expect(body.get('cover')).toBeInstanceOf(File);

      request.flush({});
    });

    it('leaves out an empty description and a missing cover when editing', () => {
      service
        .editTrack(42, {
          title: 'Midnight Dreams',
          genres: ['AMBIENT'],
          description: null,
          cover: null,
          removeCover: true,
        })
        .subscribe();

      const request: TestRequest = httpMock.expectOne('/api/users/me/tracks/42');
      const body: FormData = request.request.body as FormData;

      expect(body.has('description')).toBe(false);
      expect(body.has('cover')).toBe(false);
      expect(body.get('removeCover')).toBe('true');

      request.flush({});
    });

    it('reads the statistics, the schedule and the rejection reason of an own track quietly', () => {
      service.getTrackStatistics(42).subscribe();
      service.getPlaybackSchedule(42).subscribe();
      service.getRejectionReason(42).subscribe();

      const requests: TestRequest[] = [
        httpMock.expectOne('/api/users/me/tracks/42/statistics'),
        httpMock.expectOne('/api/users/me/tracks/42/schedule'),
        httpMock.expectOne('/api/users/me/tracks/42/rejection'),
      ];

      expect(
        requests.map((request: TestRequest) => request.request.context.get(SKIP_GLOBAL_LOADER)),
      ).toEqual([true, true, true]);

      requests.forEach((request: TestRequest) => {
        request.flush({});
      });
    });

    it('asks to change the airtime', () => {
      service
        .requestScheduleChange(42, { preferredAt: '2026-12-10T20:00:00Z', comment: 'Evening fits' })
        .subscribe();

      const request: TestRequest = httpMock.expectOne(
        '/api/users/me/tracks/42/schedule-change-requests',
      );

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual({
        preferredAt: '2026-12-10T20:00:00Z',
        comment: 'Evening fits',
      });

      request.flush({});
    });
  });
});
