import { Directive, ElementRef, HostListener, Renderer2 } from '@angular/core';

// Custom Directive 2: Animates album cover on hover (scale + glow)
@Directive({
  selector: '[appAlbumHover]',
  standalone: true
})
export class AlbumHoverDirective {
  constructor(private el: ElementRef, private renderer: Renderer2) {
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'transform 0.25s ease, filter 0.25s ease');
  }

  @HostListener('mouseenter')
  onMouseEnter() {
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1.06)');
    this.renderer.setStyle(this.el.nativeElement, 'filter', 'brightness(1.15) drop-shadow(0 4px 12px rgba(233,30,99,0.4))');
  }

  @HostListener('mouseleave')
  onMouseLeave() {
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1)');
    this.renderer.setStyle(this.el.nativeElement, 'filter', 'none');
  }
}
