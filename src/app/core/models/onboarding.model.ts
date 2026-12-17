import type { AccountType } from '../types/account-type.type';
import type { ArtistTypeRequest } from '../types/artist-type-request.type';

export interface IArtistInformation {
  typeOfArtist: ArtistTypeRequest;
  artistName: string | null;
  description: string | null;
}

export interface IOnboardingData {
  accountType: AccountType;
  mainGenres: string[];
  artistInformation: IArtistInformation | null;
}
