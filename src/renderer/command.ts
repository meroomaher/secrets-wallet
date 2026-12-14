import { Directive, ElementRef, inject, input } from "@angular/core";
declare const symbols: Record<string, string>;
declare function glyph(key: string): SVGElement;
@Directive({ selector: "button[command]" })
export class Command {
  command = input.required<string>();
  private button = inject(ElementRef<HTMLButtonElement>).nativeElement;
  ngOnInit() {
    const name = this.command();
    if (Object.hasOwn(symbols, name)) this.button.prepend(glyph(symbols[name]));
    this.button.append(name);
  }
}
