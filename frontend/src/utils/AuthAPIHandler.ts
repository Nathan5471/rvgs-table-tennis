import axios from "axios";

const apiUrl = `${window.location.origin}/api/auth`;
const api = axios.create({
  baseURL: apiUrl,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject("Axios request canceled");
    }

    return Promise.reject(
      error.response ? error.response.data : { message: "Network Error" },
    );
  },
);

export const signup = async (
  username: string,
  password: string,
  signal?: AbortSignal,
) => {
  const response = await api.post(
    "/signup",
    { username, password },
    { signal },
  );
  return response.data;
};

export const signupWithInviteCode = async (
  username: string,
  password: string,
  inviteCode: string,
  signal?: AbortSignal,
) => {
  const response = await api.post(
    `/signup/${inviteCode}`,
    { username, password },
    { signal },
  );
  return response.data;
};

export const login = async (
  username: string,
  password: string,
  signal?: AbortSignal,
) => {
  const response = await api.post("/login", { username, password }, { signal });
  return response.data;
};

export const updateAccountType = async (
  userId: string,
  accountType: string,
  signal?: AbortSignal,
) => {
  const response = await api.post(
    "/update/accountType",
    { userId, accountType },
    { signal },
  );
  return response.data;
};

export const inviteUser = async (accountType: string, signal?: AbortSignal) => {
  const response = await api.post("/invite", { accountType }, { signal });
  return response.data;
};

export const logoutCall = async (signal?: AbortSignal) => {
  const response = await api.post("/logout", {}, { signal });
  return response.data;
};

export const getCurrentUser = async (signal?: AbortSignal) => {
  const response = await api.get("/me", { signal });
  return response.data;
};

export const getInvites = async (signal?: AbortSignal) => {
  const response = await api.get("/invites", { signal });
  return response.data;
};

export const checkInviteCode = async (
  inviteCode: string,
  signal?: AbortSignal,
) => {
  const response = await api.get(`/check-invite/${inviteCode}`, { signal });
  return response.data;
};

export const cancelInvite = async (
  inviteCode: string,
  signal?: AbortSignal,
) => {
  const response = await api.delete(`/cancel-invite/${inviteCode}`, { signal });
  return response.data;
};
