import API from "./axios";

export const getGitHubData = async (username) => {
  const response = await API.get(`/api/github/${username}`);
  return response.data;
};

export const getGitHubEvents = async (username) => {
  const response = await API.get(`/api/github/${encodeURIComponent(username)}/events`);
  return response.data;
};