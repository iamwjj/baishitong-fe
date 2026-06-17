import Taro from "@tarojs/taro";

const API_BASE_URL =
  (typeof process !== "undefined" && process.env?.TARO_APP_API_BASE_URL) || "http://localhost:3000";

export async function request<T>(options: {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: unknown;
}): Promise<T> {
  const token = Taro.getStorageSync("token") || "dev-token";

  const response = await Taro.request<T>({
    url: `${API_BASE_URL}${options.url}`,
    method: options.method || "GET",
    data: options.data,
    header: {
      Authorization: token ? `Bearer ${token}` : ""
    }
  });

  if (response.statusCode < 200 || response.statusCode >= 300) {
    const data = response.data as { message?: string } | string;
    throw new Error(typeof data === "string" ? data : data.message || "请求失败");
  }

  return response.data;
}
