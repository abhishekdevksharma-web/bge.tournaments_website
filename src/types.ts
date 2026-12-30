export type Locale = 'en' | 'hi';

export type Tournament = {
  id: string;
  game: string;
  title: string;
  format: string;
  startsAt: string;
  registrationEndsAt: string | null;
  entryFee: number;
  prizePool: number;
  registered: number;
  capacity: number;
  status: string;
  phase: 'REGISTRATION_OPEN' | 'LIVE' | string;
  rules: string;
};

export type TournamentListResponse = {
  tournaments: Tournament[];
};

export type WebsiteRegistrationInput = {
  tournamentId: string;
  fullName: string;
  phone: string;
  email: string;
  termsAccepted: true;
};

export type WebsiteRegistrationResponse =
  | {
      status: 'SAVED';
      id: string;
      fullName: string;
      phone: string;
      email: string;
      tournament: string;
      submittedAt: string;
    }
  | { status: 'ACCOUNT_EXISTS' };
