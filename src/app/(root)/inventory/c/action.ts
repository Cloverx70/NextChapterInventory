import { IProduct } from "../p/action";

export interface ICategory {
  id: string;
  name: string;
  slug: string;
  status: "active" | "hidden";
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
  products: IProduct[];
}
