import API from "./axios";

export async function getMyProfile() {
  const { data } = await API.get("/api/user/profile");
  return data.user;
}

export async function updateMyProfile(updates) {
  const { data } = await API.put("/api/user/profile", updates);
  return data.user;
}

export async function updateMySettings(updates) {
  const { data } = await API.put("/api/user/settings", updates);
  return data.user;
}
