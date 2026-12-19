// Pilot-level identity: the client sends the selected user id in the x-user-id header.
// This is NOT real authentication. Add proper login (e.g. phone OTP) before a real rollout.
export function getUser(request, db) {
  const id = request.headers.get('x-user-id');
  if (!id) return null;
  return db.users.find((u) => u.id === id) ?? null;
}

export function requireRole(user, roles) {
  return Boolean(user) && roles.includes(user.role);
}
