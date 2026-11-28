import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, basis: "SI" | "IEC" = "SI") {
  const units =
    basis === "SI"
      ? ["B", "kB", "MB", "GB", "TB"]
      : ["B", "KiB", "MiB", "GiB", "TiB"];
  const step = basis === "SI" ? 1000 : 1024;
  let value = bytes;
  let index = 0;
  while (value >= step && index < units.length - 1) {
    value /= step;
    index++;
  }
  return (
    new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(value) +
    " " +
    units[index]
  );
}
