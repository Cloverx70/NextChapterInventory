import { AxiosInstance } from "@/lib/constants";
import { AxiosResponse } from "axios";
import { ICategory } from "../c/action";
import { IProduct } from "../p/action";
import { handleError } from "@/lib/utils";

export type DealAppliesTo = "products" | "categories" | "cart";
export type DealStatus = "active" | "paused";

export enum DealType {
  QUANTITY_PRICE = "QUANTITY_PRICE",
  BOGO = "BOGO",
  PERCENT_OFF = "PERCENT_OFF",
  PROMO_CODE = "PROMO_CODE",
  AMOUNT_OFF = "AMOUNT_OFF",
  CART_THRESHOLD = "CART_THRESHOLD",
}

export interface IBogoConfig {
  buyProductId: string;
  buyQty: number;
  getProductId: string;
  getQty: number;
  getPercentOff?: number;
}

export interface IPercentOffConfig {
  percent: number;
}

export interface IPromocodeConfig {
  code: string;
  benefit: IPercentOffConfig;
}

export interface QuantityPriceTier {
  minQty: number;
  price: number;
  currency: "$" | "€";
}

export interface IQuantityPriceConfig {
  tiers: QuantityPriceTier[];
}

export interface IDeal {
  id: string;
  title: string;
  benefit: string;
  trigger: string;
  type: DealType;
  config: Record<string, unknown>;
  scope: DealAppliesTo;
  scopeIds: string[];
  priority: number;
  status: DealStatus;
  allowWithOtherDeals: boolean;
  allowWithPromoCodes: boolean;
  start?: Date;
  end?: Date;
  products: IProduct[];
  categories: ICategory[];
  createdAt: Date;
  updatedAt: Date;
}

interface IAllResponse {
  code: number;
  message: string;
  data: {
    deals: IDeal[];
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
interface IResponse {
  code: number;
  message: string;
  data?: IDeal;
}

export async function GetAllDeals(q: string, limit: number, page: number) {
  try {
    const query = q?.trim();
    const res: AxiosResponse<IAllResponse> = await AxiosInstance.get(`/deal`, {
      params: { q: query ? query : undefined, l: limit, p: page },
      withCredentials: true,
    });

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while retreiving deals",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function GetDeal(id: string) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.get(
      `/deal/${id}`,
      {
        withCredentials: true,
      },
    );

    if (res.status !== 200)
      throw new Error(
        res.data.message || "Something went wrong while retreiving deal",
      );

    return res.data.data;
  } catch (error) {
    handleError(error);
  }
}

export async function UpdateDeal(
  id: string,
  type:
    | "QUANTITY_PRICE"
    | "BOGO"
    | "PROMO_CODE"
    | "PERCENT_OFF"
    | "AMOUNT_OFF"
    | "CART_THRESHOLD",

  title?: string,
  benefit?: string,
  trigger?: string,
  scope?: "products" | "categories" | "cart",
  scopeIds?: string[],
  priority?: number,
  status?: "active" | "paused",
  allowWithOtherDeals?: boolean,
  allowWithPromoCodes?: boolean,
  start?: Date,
  end?: Date,
  config?: Record<string, unknown>,
) {
  try {
    const res: AxiosResponse<IResponse> = await AxiosInstance.put(
      `/deal/${id}`,
      {
        title,
        benefit,
        trigger,
        scope,
        scopeIds,
        priority,
        status,
        allowWithOtherDeals,
        allowWithPromoCodes,
        start,
        end,
        type,
        config,
      },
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
