// Utility functions for formatting real-time dates and localized strings in Bangla/English

const bnDigits: Record<string, string> = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

export function toBnDigits(strNum: string | number): string {
  return String(strNum).replace(/[0-9]/g, (match) => bnDigits[match] || match);
}

const bnMonths = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

export function formatDateTime(dateInput?: string | Date | number, isBn: boolean = true): string {
  if (!dateInput) return isBn ? 'সদ্য' : 'Just now';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);

  const day = d.getDate();
  const monthIdx = d.getMonth();
  const year = d.getFullYear();

  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const seconds = d.getSeconds().toString().padStart(2, '0');
  const ampm = hours >= 12 ? (isBn ? 'পিএম' : 'PM') : (isBn ? 'এএম' : 'AM');

  hours = hours % 12;
  hours = hours ? hours : 12; // hour '0' should be '12'
  const hoursStr = hours.toString().padStart(2, '0');

  if (isBn) {
    const dayBn = toBnDigits(day);
    const monthBn = bnMonths[monthIdx];
    const yearBn = toBnDigits(year);
    const timeBn = toBnDigits(`${hoursStr}:${minutes}:${seconds}`);
    return `${dayBn} ${monthBn} ${yearBn}, ${timeBn} ${ampm}`;
  } else {
    const monthEn = d.toLocaleString('en-US', { month: 'short' });
    return `${day} ${monthEn} ${year}, ${hoursStr}:${minutes}:${seconds} ${ampm}`;
  }
}

export function formatShortDate(dateInput?: string | Date | number, isBn: boolean = true): string {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);

  const day = d.getDate();
  const monthIdx = d.getMonth();
  const year = d.getFullYear();

  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? (isBn ? 'PM' : 'PM') : (isBn ? 'AM' : 'AM');

  hours = hours % 12;
  hours = hours ? hours : 12;

  if (isBn) {
    const dayBn = toBnDigits(day);
    const monthBn = bnMonths[monthIdx];
    const timeBn = toBnDigits(`${hours}:${minutes}`);
    return `${dayBn} ${monthBn}, ${timeBn} ${ampm}`;
  } else {
    const monthEn = d.toLocaleString('en-US', { month: 'short' });
    return `${day} ${monthEn}, ${hours}:${minutes} ${ampm}`;
  }
}

export function formatRelativeTime(dateInput?: string | Date | number, isBn: boolean = true): string {
  if (!dateInput) return isBn ? 'এখনই' : 'Just now';
  const d = new Date(dateInput);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (diffSec < 60) {
    return isBn ? 'এইমাত্র' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return isBn ? `${toBnDigits(diffMin)} মিনিট আগে` : `${diffMin}m ago`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return isBn ? `${toBnDigits(diffHours)} ঘণ্টা আগে` : `${diffHours}h ago`;
  }
  return formatShortDate(dateInput, isBn);
}
