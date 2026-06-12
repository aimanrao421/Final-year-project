export interface SubService {
  name?: string;
  Price?: number | string;
  price?: number | string;
  [key: string]: unknown;
}

interface ServiceLike {
  name?: string;
  category?: string;
  image?: string;
  price?: number | string;
  Price?: number | string;
  servicePrice?: number | string;
  subservice?: SubService[];
  subService?: SubService[];
  subServices?: SubService[];
  SubService?: SubService[];
  Subservice?: SubService[];
  sub_service?: SubService[];
}

export const parseSubService = (item: SubService | null | undefined) => {
  if (!item) return { name: "Service", price: 0 };
  const rawPrice = item.Price ?? item.price ?? 0;
  const keyName = Object.keys(item).find((key) => !["Price", "price", "name"].includes(key));
  const price = Number(String(rawPrice).replace(/[^0-9.]/g, "")) || 0;
  const name = String(item.name || keyName || "Service");
  return { name, price };
};

export const getSubServices = (service: ServiceLike) =>
  service.subservice || service.subService || service.subServices || service.SubService || service.Subservice || service.sub_service || [];

export const getServicePrice = (service: ServiceLike) => {
  const directPrice = Number(service.price || service.Price || service.servicePrice || 0);
  if (directPrice > 0) return directPrice;
  const prices = getSubServices(service).map((item) => parseSubService(item).price).filter((price) => price > 0);
  return prices.length ? Math.min(...prices) : 0;
};

export const getServiceFallbackImage = (service: ServiceLike) => {
  if (service.image) return service.image;
  const text = `${service.name || ""} ${service.category || ""}`.toLowerCase();

  if (text.includes("bridal") || text.includes("makeup")) return "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900";
  if (text.includes("hair") || text.includes("keratin") || text.includes("color")) return "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900";
  if (text.includes("facial") || text.includes("skin")) return "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900";
  if (text.includes("nail") || text.includes("manicure") || text.includes("pedicure")) return "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900";
  if (text.includes("wax")) return "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=900";
  if (text.includes("massage")) return "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=900";
  if (text.includes("thread")) return "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=900";

  return "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=900";
};

export const parseSubServicesText = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, pricePart] = line.split("-").map((part) => part.trim());
      return { name: namePart || "Service", Price: Number(pricePart || 0) || 0 };
    });

export const subServicesToText = (items: SubService[] | undefined) =>
  (items || []).map((item) => {
    const parsed = parseSubService(item);
    return `${parsed.name} - ${parsed.price}`;
  }).join("\n");