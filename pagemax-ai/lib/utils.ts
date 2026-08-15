import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDzd(amount: number, locale: string = "ar-DZ"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "DZD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatStars(n: number, locale: string = "ar-DZ"): string {
  return new Intl.NumberFormat(locale).format(n);
}
