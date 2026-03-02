import { AxiosInstance } from "@/lib/constants";
import { AxiosResponse } from "axios";
import { ICategory } from "../c/action";
import { handleError } from "@/lib/utils";

export interface IProduct {
  id: string;
  ImageURL: string;
  title: string;
  sku: string;
  stock: number;
  status: "active" | "out-of-stock" | "low-on-stock" | "inactive";
  wholesalePrice: number;
  profitPrice: string;
  totalPrice: number;
  currency: "$" | "€";
  createdAt: Date;
  updatedAt: Date;
  category: ICategory | null;
}

interface IAllResponse {
  data: {
    products: IProduct[];
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
  message: string;
  code: number;
}

interface IResponse {
  data: IProduct;
  message: string;
  code: number;
}

export async function GetAllProducts(q: string, limit: number, page: number) {
  try {
    const query = q?.trim();
    const res: AxiosResponse<IAllResponse> = await AxiosInstance.get(
      `/product`,
      {
        params: { q: query ? query : undefined, l: limit, p: page },
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while retreiving products",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function GetAllProductsUncategorized(q?: string) {
  try {
    const query = q?.trim();
    const res: AxiosResponse<IAllResponse> = await AxiosInstance.get(
      `/product/uncategorized`,
      {
        params: query ? { q: query } : undefined,
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message ||
          "Something went wrong while retreiving uncategorized products",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function GetProductById(id: string) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.get(
      `/product/${id}`,
      {
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while retreiving product",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function CreateProduct(
  image: File | undefined,
  title: string,
  sku: string,
  stock: number,
  wholesalePrice: number,
  profitPrice: number,
  currency: "$" | "€",
  cid: string | undefined,
) {
  try {
    const formData = new FormData();

    if (image) formData.append("image", image);
    formData.append("title", title);
    formData.append("sku", sku);
    formData.append("stock", stock.toString());
    formData.append("wholesalePrice", wholesalePrice.toString());
    formData.append("profitPrice", profitPrice.toString());
    formData.append("currency", currency);
    if (cid) formData.append("cid", cid);

    const res: AxiosResponse<IAllResponse> = await AxiosInstance.post(
      `/product`,
      formData,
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

export async function DuplicateProduct(id: string) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.post(
      `/product/duplicate/${id}`,
      {
        withCredentials: true,
      },
    );

    if (res.status !== 201)
      throw new Error(
        res.data.message || "Something went wrong while duplicating product",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function DeleteProduct(id: string) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.delete(
      `product/${id}`,
      {
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while duplicating product",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function UpdateProduct(
  id: string,
  removeImage?: boolean,
  status?: "active" | "out-of-stock" | "low-on-stock" | "inactive",
  image?: File,
  title?: string,
  sku?: string,
  stock?: number,
  wholesalePrice?: number,
  profitPrice?: number,
  currency?: "$" | "€",
  cid?: string | null | undefined,
) {
  try {
    const formData = new FormData();

    if (removeImage) formData.append("removeImage", `${removeImage}`);
    if (image) formData.append("image", image);
    if (title) formData.append("title", title);
    if (sku) formData.append("sku", sku);
    if (stock) formData.append("stock", stock.toString());
    if (wholesalePrice)
      formData.append("wholesalePrice", wholesalePrice.toString());
    if (profitPrice) formData.append("profitPrice", profitPrice.toString());
    if (currency) formData.append("currency", currency);
    if (cid) {
      formData.append("cid", cid);
    } else if (cid === null) formData.append("cid", "null");
    if (status) formData.append("status", status);

    const res: AxiosResponse<IAllResponse> = await AxiosInstance.put(
      `/product/${id}`,
      formData,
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
