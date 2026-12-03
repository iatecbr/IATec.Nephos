/** The formats of the audience of the application. `Intl` does the work, so no library is needed. */
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 });
const currencyWhole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('pt-BR');
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const percentWhole = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });
/** UTC-3, the time zone of the audience, so the hour on screen does not depend on the machine that runs the page. */
const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const fullDay = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' });

export const formatCurrency = (value: number): string => currency.format(value);
export const formatCurrencyWhole = (value: number): string => currencyWhole.format(value);
export const formatNumber = (value: number): string => number.format(value);
export const formatPercent = (value: number): string => percent.format(value);
export const formatPercentWhole = (value: number): string => percentWhole.format(value);
export const formatDateTime = (iso: string): string => dateTime.format(new Date(iso));
export const formatDay = (iso: string): string => day.format(new Date(iso));
export const formatMonth = (iso: string): string => month.format(new Date(iso)).replace('.', '');
export const formatFullDay = (iso: string): string => fullDay.format(new Date(iso));
/** The change with its sign, so the direction is in the text and not only in the color. */
export const formatChange = (change: number): string => (change > 0 ? `+${formatPercent(change)}` : formatPercent(change));
