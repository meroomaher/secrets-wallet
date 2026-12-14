import {
  ApplicationRef,
  Component,
  ComponentRef,
  createComponent,
} from "@angular/core";
import { Command } from "./command";

const sections = [
  {
    label: "WORKSPACE",
    pages: [
      "Overview",
      "All secrets",
      "Favorites",
      "Collections",
      "Servers",
      "Recently Used",
      "Trash",
    ],
  },
  {
    label: "TOOLS",
    pages: [
      "Environment Studio",
      "SSH keys",
      "SSH configuration",
      "Hosts files",
      "Generators",
    ],
  },
  {
    label: "MANAGEMENT",
    pages: [
      "Wallets",
      "Import and Export",
      "Backups",
      "Security",
      "Settings",
      "Help and About",
    ],
  },
] as const;
type Destination = (typeof sections)[number]["pages"][number];

@Component({
  selector: "aside[is=veyra-sidebar]",
  imports: [Command],
  host: { role: "navigation", "aria-label": "Workspace" },
  template: `
    <div class="row"><img src="icon.png" width="38" alt="" /><b>Veyra</b></div>
    @for (section of sections; track section.label) {
      <small>{{ section.label }}</small>
      @for (name of section.pages; track name) {
        <button
          type="button"
          [command]="name"
          [class.active]="current === name"
          [attr.aria-current]="current === name ? 'page' : null"
          (click)="select(name)"
        ></button>
      }
    }
  `,
})
class Sidebar {
  readonly sections = sections;
  current!: string;
  select!: (name: Destination) => void;
}

// Keep the native aside as the flex item and the target of the collapse control.
export function registerSidebar(application: Promise<ApplicationRef>) {
  customElements.define(
    "veyra-sidebar",
    class extends HTMLElement {
      current!: string;
      select!: (name: Destination) => void;
      failed!: () => void;
      private ref?: ComponentRef<Sidebar>;
      async connectedCallback() {
        const app = await application;
        if (!this.isConnected || this.ref) return;
        const ref = createComponent(Sidebar, {
          environmentInjector: app.injector,
          hostElement: this,
        });
        this.ref = ref;
        ref.instance.current = this.current;
        ref.instance.select = (name) => {
          try {
            this.select(name);
          } catch {
            this.failed();
          }
        };
        app.attachView(ref.hostView);
        ref.changeDetectorRef.detectChanges();
      }
      disconnectedCallback() {
        this.ref?.destroy();
        this.ref = undefined;
      }
    },
    { extends: "aside" },
  );
}
