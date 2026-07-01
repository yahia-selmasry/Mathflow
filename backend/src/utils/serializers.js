// Strips server-internal fields (password hash, timestamps not part of
// the public contract) before sending user data to the client.
function serializeUser(user) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    grade: user.grade,
    hobbyPreference: user.hobbyPreference,
  };
}

module.exports = { serializeUser };
