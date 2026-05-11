import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(d: Date | string, opts?: Intl.DateTimeFormatOptions): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleDateString('en-US', opts ?? { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatTime(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function ageInYears(dob: Date | string): number {
  const birth = typeof dob === 'string' ? new Date(dob) : dob;
  const ms = Date.now() - birth.getTime();
  return Math.floor(ms / (365.25 * 24 * 60 * 60 * 1000));
}

export function ageGroup(years: number): string {
  if (years < 1) return 'infant';
  if (years < 3) return 'toddler';
  if (years < 6) return 'preschool';
  if (years < 10) return 'school age';
  if (years < 13) return 'preteen';
  return 'teen';
}
