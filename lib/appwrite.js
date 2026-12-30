import { Client, Account, Databases, Storage, ID, Query } from "appwrite";

const client = new Client()
  .setEndpoint("https://fra.cloud.appwrite.io/v1")
  .setProject("6b1055dd000ff5a6a5cb");

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { ID, Query };

export const DATABASE_ID = "6b301206002e3be08f35";
export const STORAGE_ID = "6b3416910016d0dafe4e";
export const COLLECTIONS = {
  USERS: "USERS",
  POSTS: "6b301886002f34f3b338",
  COMMENTS: "6b3019f4002494c77a8a",
};