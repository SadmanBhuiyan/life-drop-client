"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// No baseURL on purpose: auth requests must go to the host the user is
// actually browsing, otherwise the session cookie is written to a different
// origin and sign-in silently fails.
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const getAuthToken = async () => {
  const { data } = await authClient.token();
  return data ? data.token : null;
};
