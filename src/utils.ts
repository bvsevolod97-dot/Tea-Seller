export const formatWeight = (g: number) => g >= 1000 ? `${g} г (${(g/1000).toFixed(2)} кг)` : `${g} г`;
export const normSearch = (s: string) => s.toLowerCase().trim().replace(/\s+/g,' ');
export const isFresh = (iso: string, minutes=15) => !!iso && Date.now() - new Date(iso).getTime() <= minutes*60*1000;
