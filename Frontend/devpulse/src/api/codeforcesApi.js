
import API from "./axios";

export const getCodeforcesData = async (handle) => {
  const response = await API.get(`/api/codeforces/${handle}`);
  return response.data;
};
