/*
 * TEMPORARY shipping table (agreed with the client on 2026-12-15) until real courier rates arrive.
 */
export const FREE_SHIPPING_FROM = 1200; // EGP

export const WHATSAPP = '201093317393'; // international format for wa.me
export const WHATSAPP_DISPLAY = '01093317393';
export const waLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

type Zone = { fee: number; days: [number, number]; name: { ar: string; en: string } };
const ZONES: Record<'metro' | 'delta' | 'upper' | 'far', Zone> = {
  metro: { fee: 60, days: [1, 2], name: { ar: 'القاهرة الكبرى', en: 'Greater Cairo' } },
  delta: { fee: 75, days: [2, 3], name: { ar: 'الدلتا والقناة', en: 'Delta and Canal' } },
  upper: { fee: 90, days: [3, 4], name: { ar: 'الصعيد', en: 'Upper Egypt' } },
  far: { fee: 110, days: [4, 6], name: { ar: 'المحافظات الحدودية', en: 'Frontier governorates' } },
};

export const GOVS: { ar: string; en: string; zone: keyof typeof ZONES }[] = [
  { ar: 'القاهرة', en: 'Cairo', zone: 'metro' },
  { ar: 'الجيزة', en: 'Giza', zone: 'metro' },
  { ar: 'القليوبية', en: 'Qalyubia', zone: 'metro' },
  { ar: 'الإسكندرية', en: 'Alexandria', zone: 'delta' },
  { ar: 'الشرقية', en: 'Sharqia', zone: 'delta' },
  { ar: 'الدقهلية', en: 'Dakahlia', zone: 'delta' },
  { ar: 'الغربية', en: 'Gharbia', zone: 'delta' },
  { ar: 'المنوفية', en: 'Monufia', zone: 'delta' },
  { ar: 'البحيرة', en: 'Beheira', zone: 'delta' },
  { ar: 'كفر الشيخ', en: 'Kafr El Sheikh', zone: 'delta' },
  { ar: 'دمياط', en: 'Damietta', zone: 'delta' },
  { ar: 'بورسعيد', en: 'Port Said', zone: 'delta' },
  { ar: 'الإسماعيلية', en: 'Ismailia', zone: 'delta' },
  { ar: 'السويس', en: 'Suez', zone: 'delta' },
  { ar: 'الفيوم', en: 'Faiyum', zone: 'upper' },
  { ar: 'بني سويف', en: 'Beni Suef', zone: 'upper' },
  { ar: 'المنيا', en: 'Minya', zone: 'upper' },
  { ar: 'أسيوط', en: 'Asyut', zone: 'upper' },
  { ar: 'سوهاج', en: 'Sohag', zone: 'upper' },
  { ar: 'قنا', en: 'Qena', zone: 'upper' },
  { ar: 'الأقصر', en: 'Luxor', zone: 'upper' },
  { ar: 'أسوان', en: 'Aswan', zone: 'upper' },
  { ar: 'البحر الأحمر', en: 'Red Sea', zone: 'far' },
  { ar: 'الوادي الجديد', en: 'New Valley', zone: 'far' },
  { ar: 'مطروح', en: 'Matrouh', zone: 'far' },
  { ar: 'شمال سيناء', en: 'North Sinai', zone: 'far' },
  { ar: 'جنوب سيناء', en: 'South Sinai', zone: 'far' },
];

export const zoneOf = (gov: string) => {
  const g = GOVS.find((x) => x.ar === gov || x.en === gov);
  return g ? ZONES[g.zone] : null;
};
export const shippingFor = (gov: string, subtotal: number) => {
  const z = zoneOf(gov);
  if (!z) return null;
  return { fee: subtotal >= FREE_SHIPPING_FROM ? 0 : z.fee, days: z.days };
};
export const zones = Object.values(ZONES);
