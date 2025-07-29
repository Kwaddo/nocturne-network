import { initQueryClient } from "@ts-rest/react-query";
import { authContract } from "./contracts/auth.contract";
import { postsContract } from "./contracts/posts.contract";
import { chatContract } from "./contracts/chat.contract";
import { notificationContract } from "./contracts/notification.contract";
import { groupsContract } from "./contracts/groups.contract";
import { profileContract } from "./contracts/profile.contract";
import { connectionContract } from "./contracts/connection.contract";

const API_BASE_URL = "https://localhost:8080";

export const authClient = initQueryClient(authContract, {
  baseUrl: API_BASE_URL,
  credentials: "include",
});

export const postsClient = initQueryClient(postsContract, {
  baseUrl: API_BASE_URL,
  credentials: "include",
});

export const groupsClient = initQueryClient(groupsContract, {
  baseUrl: API_BASE_URL,
  credentials: "include",
});

export const chatClient = initQueryClient(chatContract, {
  baseUrl: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  credentials: "include",
});

export const notificationsClient = initQueryClient(notificationContract, {
  baseUrl: API_BASE_URL,
  credentials: "include",
});

export const profileClient = initQueryClient(profileContract, {
  baseUrl: API_BASE_URL,
  credentials: "include",
});

export const connectionClient = initQueryClient(connectionContract, {
  baseUrl: API_BASE_URL,
  credentials: "include",
});
