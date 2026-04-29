export type GameType = '1m' | '3m' | '5m';

export interface GameResult {
  period: string;
  type: GameType;
  result: number;
  color: 'red' | 'green' | 'violet';
  size: 'big' | 'small';
  status: 'drawing' | 'finalized';
  endTime: string;
}

export interface GameState {
  timer: number;
  period: string;
  lastResult: GameResult | null;
}

export interface UserProfile {
  uid: string;
  phoneNumber: string;
  balance: number;
  winningBalance: number;
  referralCode: string;
  referrerId: string | null;
  inviteCode: string;
}

export interface Bet {
  id?: string;
  userId: string;
  gameId: string;
  period: string;
  gameType: GameType;
  amount: number;
  selection: string;
  selectionType: 'number' | 'color' | 'size';
  status: 'pending' | 'won' | 'lost';
  winAmount: number;
  createdAt: string;
}
