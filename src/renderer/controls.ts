import { Directive, ElementRef, inject, input } from "@angular/core";
// Keep native controls across Back/Continue without copying password values into Angular state.
@Directive({ selector: "ng-container[controls]" })
export class Controls {
  controls = input.required<HTMLElement[]>();
  private anchor = inject(ElementRef<Comment>).nativeElement;
  ngOnInit() {
    this.anchor.before(...this.controls());
  }
  ngOnDestroy() {
    for (const field of this.controls()) field.remove();
  }
}
