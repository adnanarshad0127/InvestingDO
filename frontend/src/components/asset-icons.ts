import { Building2, CalendarClock, ChartNoAxesCombined, CircleDollarSign, Gem, Wheat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { AssetClass } from "@/data/learn";

export const assetIcons: Record<AssetClass["icon"], LucideIcon> = {
  forex: CircleDollarSign,
  indices: ChartNoAxesCombined,
  stocks: Building2,
  commodities: Wheat,
  metals: Gem,
  futures: CalendarClock,
};
