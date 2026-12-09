/** Countries with their phone dial codes, for the lead form. Add or remove rows freely. */
export type Country = { name: string; dial: string };

export const COUNTRIES: Country[] = [
  { name: "Pakistan", dial: "92" }, { name: "India", dial: "91" }, { name: "Bangladesh", dial: "880" }, { name: "Sri Lanka", dial: "94" },
  { name: "Nepal", dial: "977" }, { name: "United Arab Emirates", dial: "971" }, { name: "Saudi Arabia", dial: "966" }, { name: "Qatar", dial: "974" },
  { name: "Kuwait", dial: "965" }, { name: "Oman", dial: "968" }, { name: "Bahrain", dial: "973" }, { name: "Iraq", dial: "964" },
  { name: "Jordan", dial: "962" }, { name: "Lebanon", dial: "961" }, { name: "Israel", dial: "972" }, { name: "Turkey", dial: "90" },
  { name: "Egypt", dial: "20" }, { name: "Morocco", dial: "212" }, { name: "Algeria", dial: "213" }, { name: "Tunisia", dial: "216" },
  { name: "Nigeria", dial: "234" }, { name: "Ghana", dial: "233" }, { name: "Kenya", dial: "254" }, { name: "Tanzania", dial: "255" },
  { name: "Uganda", dial: "256" }, { name: "Ethiopia", dial: "251" }, { name: "Zambia", dial: "260" }, { name: "Zimbabwe", dial: "263" },
  { name: "South Africa", dial: "27" }, { name: "Cameroon", dial: "237" }, { name: "Senegal", dial: "221" },
  { name: "United Kingdom", dial: "44" }, { name: "Ireland", dial: "353" }, { name: "Germany", dial: "49" }, { name: "France", dial: "33" },
  { name: "Spain", dial: "34" }, { name: "Italy", dial: "39" }, { name: "Portugal", dial: "351" }, { name: "Netherlands", dial: "31" },
  { name: "Belgium", dial: "32" }, { name: "Switzerland", dial: "41" }, { name: "Austria", dial: "43" }, { name: "Sweden", dial: "46" },
  { name: "Norway", dial: "47" }, { name: "Denmark", dial: "45" }, { name: "Poland", dial: "48" }, { name: "Greece", dial: "30" },
  { name: "Cyprus", dial: "357" }, { name: "Ukraine", dial: "380" }, { name: "Russia", dial: "7" },
  { name: "United States", dial: "1" }, { name: "Canada", dial: "1" }, { name: "Mexico", dial: "52" }, { name: "Brazil", dial: "55" },
  { name: "Argentina", dial: "54" }, { name: "Colombia", dial: "57" },
  { name: "Australia", dial: "61" }, { name: "New Zealand", dial: "64" }, { name: "Singapore", dial: "65" }, { name: "Malaysia", dial: "60" },
  { name: "Indonesia", dial: "62" }, { name: "Philippines", dial: "63" }, { name: "Thailand", dial: "66" }, { name: "Vietnam", dial: "84" },
  { name: "Hong Kong", dial: "852" }, { name: "China", dial: "86" }, { name: "Japan", dial: "81" }, { name: "South Korea", dial: "82" },
];

/** "0300 1234567" + dial "92" -> "+923001234567" (a leading 0 is dropped). Returns "" when no digits were typed. */
export function toInternational(dial: string, input: string): string {
  const raw = input.trim();
  if (!raw) return "";
  if (raw.startsWith("+")) return `+${raw.replace(/\D/g, "")}`;
  if (!dial) return raw; // no country chosen: send what was typed and let the server check it
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  return digits ? `+${dial}${digits}` : "";
}
