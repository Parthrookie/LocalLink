import type { Provider } from "./provider";

export interface Favorite {
  _id: string;
  user: string;
  provider: Provider;
  createdAt: string;
  updatedAt: string;
}