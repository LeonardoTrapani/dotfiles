const LIMITS = { basic: 1, pro: 5, team: 50 };
export function assertCanInvite(org) {
  if (org.members.length >= LIMITS[org.plan]) throw new Error("Hai raggiunto il numero massimo di utenti");
}
