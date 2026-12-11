export function tournamentRegistrationPath(tournamentId: number) {
  return `/teams?register=${tournamentId}`;
}

export function getRegistrationTournamentId(search: string): number | null {
  const value = new URLSearchParams(search).get("register");
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
