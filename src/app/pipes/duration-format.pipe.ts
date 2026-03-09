import { Pipe, PipeTransform } from '@angular/core';

// Custom Pipe 2: Format seconds to mm:ss or pass-through string durations
@Pipe({
  name: 'durationFormat',
  standalone: true,
  pure: true
})
export class DurationFormatPipe implements PipeTransform {
  transform(value: number | string): string {
    if (typeof value === 'string') return value; // already formatted
    if (!value || isNaN(value)) return '0:00';
    const m = Math.floor(value / 60);
    const s = Math.floor(value % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
