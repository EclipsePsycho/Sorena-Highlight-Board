import { format } from 'date-fns-jalali';

export function formatJalali(date: Date | number, formatStr: string = 'yyyy/MM/dd'): string {
  return format(date, formatStr);
}

const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(str: string | number): string {
  return str.toString().replace(/\d/g, (d) => persianDigits[parseInt(d)]);
}

export function getTodayJalali(): string {
  return formatJalali(new Date(), 'eeee d MMMM yyyy');
}
