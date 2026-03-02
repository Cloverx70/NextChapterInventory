import { AxiosInstance } from "@/lib/constants";
import { AxiosResponse } from "axios";
import { IProduct } from "../p/action";
import { handleError } from "@/lib/utils";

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

interface IAllResponse {
  code: number;
  message: string;
  data: {
    categories: ICategory[];
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
interface IResponse {
  code: number;
  message: string;
  data?: ICategory;
}
export async function GetAllCategories(q: string, limit: number, page: number) {
  try {
    const query = q?.trim();
    const res: AxiosResponse<IAllResponse> = await AxiosInstance.get(
      `/category`,
      {
        params: { q: query ? query : undefined, l: limit, p: page },
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while retreiving categories",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function GetCategoryById(id: string) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.get(
      `/category/${id}`,
      {
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while retreiving category",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function UpdateCategory(
  id: string,
  name?: string,
  featured?: boolean,
  status?: "active" | "hidden",
  products?: string[],
) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.put(
      `/category/${id}`,
      { status, name, featured, products },
      {
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while updating the product",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function CreateCategory(
  name: string,
  featured: boolean,
  status: "active" | "hidden",
  products: string[],
) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.post(
      `/category`,
      { status, name, featured, products },
      {
        withCredentials: true,
      },
    );

    if (res.status !== 201)
      throw new Error(
        res.data.message || "Something went wrong while creating the product",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function DeleteCategory(id: string) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.delete(
      `/category/${id}`,
      {
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while deleting the product",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}
