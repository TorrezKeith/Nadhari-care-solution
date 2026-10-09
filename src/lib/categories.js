import { Stethoscope, Package, Wrench, Armchair, FlaskConical, LayoutGrid } from "lucide-react";

// One accent per category, all drawn from the Nadhari logo palette.
export const CATEGORY_STYLE = {
  All: { icon: LayoutGrid, bg: "bg-brand-100", fg: "text-brand-700" },
  Devices: { icon: Stethoscope, bg: "bg-brand-100", fg: "text-brand-700" },
  Consumables: { icon: Package, bg: "bg-leaf-100", fg: "text-leaf-600" },
  "Spare Parts": { icon: Wrench, bg: "bg-[#D6F1FA]", fg: "text-[#0B7FA3]" },
  Furniture: { icon: Armchair, bg: "bg-[#E3E9F7]", fg: "text-[#2F4FA0]" },
  "Lab Equipment": { icon: FlaskConical, bg: "bg-[#DDF3EC]", fg: "text-[#1B7F62]" },
};

export function categoryStyle(name) {
  return CATEGORY_STYLE[name] || CATEGORY_STYLE.Devices;
}