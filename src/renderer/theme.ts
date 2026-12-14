import { registerPage } from "./page";
import { Wallets, Backups, Transfers } from "./wallets";
import { Studio } from "./studio";
import { Generator, SSH } from "./generators";
import { registerRecords } from "./record";
import { registerBrowser } from "./browser";
import { registerSetup } from "./setup";
import { registerToolbar } from "./toolbar";
import { registerSidebar } from "./sidebar";
import { registerOverview } from "./overview";
import {
  Component,
  ComponentRef,
  Directive,
  ElementRef,
  createComponent,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { createApplication } from "@angular/platform-browser";

type Theme = "system" | "light" | "dark";
declare function glyph(key: string): SVGElement;

@Directive({ selector: "[themeIcon]" })
class ThemeIcon {
  themeIcon = input.required<string>();
  private element = inject(ElementRef<HTMLButtonElement>);
  ngOnInit() {
    this.element.nativeElement.append(glyph(this.themeIcon()));
  }
}

@Component({
  selector: "veyra-theme",
  imports: [ThemeIcon],
  host: {
    class: "theme-toggle inline-flex rounded-full",
    role: "group",
    "aria-label": "Theme",
  },
  template: ` @for (option of options; track option.name) {
    <button
      type="button"
      class="icon-only"
      [themeIcon]="option.icon"
      [title]="option.name + ' theme'"
      [attr.aria-label]="option.name + ' theme'"
      [attr.aria-pressed]="active() === option.name"
      [disabled]="busy()"
      (click)="select(option.name)"
    ></button>
  }`,
})
class ThemeToggle {
  readonly options = [
    { name: "system", icon: "monitor" },
    { name: "light", icon: "sun" },
    { name: "dark", icon: "moon" },
  ] as const;
  readonly active = signal<Theme>("system");
  readonly busy = signal(false);
  readonly save = input.required<(mode: Theme) => Promise<void>>();
  readonly failed = output<void>();
  async select(mode: Theme) {
    this.busy.set(true);
    try {
      await this.save()(mode);
      this.active.set(mode);
    } catch {
      this.failed.emit();
    } finally {
      this.busy.set(false);
    }
  }
}

const application = createApplication();
customElements.define(
  "veyra-theme",
  class extends HTMLElement {
    initial!: Theme;
    save!: (mode: Theme) => Promise<void>;
    onFailure!: () => void;
    private ref?: ComponentRef<ThemeToggle>;
    async connectedCallback() {
      const app = await application;
      if (!this.isConnected || this.ref) return;
      const ref = createComponent(ThemeToggle, {
        environmentInjector: app.injector,
        hostElement: this,
      });
      this.ref = ref;
      ref.instance.active.set(this.initial);
      ref.setInput("save", this.save);
      ref.instance.failed.subscribe(this.onFailure);
      app.attachView(ref.hostView);
      ref.changeDetectorRef.detectChanges();
    }
    disconnectedCallback() {
      this.ref?.destroy();
      this.ref = undefined;
    }
  },
);
registerOverview(application);
registerSidebar(application);
registerToolbar(application);
registerSetup(application);
registerBrowser(application);
registerRecords(application);
registerPage(application, "veyra-wallets", Wallets);
registerPage(application, "veyra-backups", Backups);
registerPage(application, "veyra-transfers", Transfers);
registerPage(application, "veyra-studio", Studio);
registerPage(application, "veyra-generator", Generator);
registerPage(application, "veyra-ssh", SSH);
