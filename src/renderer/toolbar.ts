import {
  ApplicationRef,
  Component,
  ComponentRef,
  createComponent,
  signal,
} from "@angular/core";
import { Command } from "./command";

interface ToolbarModel {
  wallet: string;
  profiles: string[];
  level: number;
  expanded: boolean;
  toggle: () => boolean;
  search: (value: string) => void;
  privacy: (level: number) => Promise<void>;
  wallets: () => void;
  create: () => void;
  lock: () => Promise<void>;
  failure: () => void;
}

@Component({
  selector: "veyra-toolbar",
  imports: [Command],
  host: { class: "contents" },
  template: `
    <div class="row">
      <button
        class="icon-only"
        title="Toggle navigation"
        aria-label="Toggle navigation"
        aria-controls="workspace-nav"
        [attr.aria-expanded]="model.expanded"
        (click)="model.expanded = model.toggle()"
      >
        <ng-content select="[toggleIcon]" />
      </button>
      <ng-content select="[walletMark]" />
      <button
        class="active-wallet"
        title="Manage or switch wallets"
        [command]="model.wallet"
        (click)="model.wallets()"
      ></button>
      <select
        aria-label="Privacy"
        #privacy
        [disabled]="changing()"
        (change)="change(privacy)"
      >
        @for (profile of model.profiles; track $index) {
          <option [selected]="$index === model.level">{{ profile }}</option>
        }
      </select>
      <ng-content select="veyra-theme" />
      <button command="Lock" [disabled]="locking()" (click)="lock()"></button>
    </div>
    <div class="row">
      <ng-content select="[searchIcon]" />
      <input
        #search
        type="text"
        autocomplete="off"
        spellcheck="false"
        placeholder="Search titles, tags and field names…"
        aria-label="Search titles, tags and field names…"
        (input)="model.search(search.value)"
      />
      <button
        class="primary"
        command="New secret"
        (click)="model.create()"
      ></button>
    </div>
  `,
})
class Toolbar {
  model!: ToolbarModel;
  readonly changing = signal(false);
  readonly locking = signal(false);
  async change(select: HTMLSelectElement) {
    const level = select.selectedIndex;
    // Keep the confirmed policy visible until the main process authorizes the change.
    select.selectedIndex = this.model.level;
    if (this.changing()) return;
    this.changing.set(true);
    try {
      await this.model.privacy(level);
    } finally {
      this.changing.set(false);
    }
  }
  async lock() {
    if (this.locking()) return;
    this.locking.set(true);
    try {
      await this.model.lock();
    } catch {
      this.model.failure();
    } finally {
      this.locking.set(false);
    }
  }
}

export function registerToolbar(application: Promise<ApplicationRef>) {
  customElements.define(
    "veyra-toolbar",
    class extends HTMLElement {
      model!: ToolbarModel;
      slots!: Node[][];
      focusOnMount = false;
      private ref?: ComponentRef<Toolbar>;
      focusSearch() {
        this.querySelector("input")?.focus();
      }
      async connectedCallback() {
        const app = await application;
        if (!this.isConnected || this.ref) return;
        const ref = createComponent(Toolbar, {
          environmentInjector: app.injector,
          hostElement: this,
          projectableNodes: this.slots,
        });
        this.ref = ref;
        ref.instance.model = this.model;
        app.attachView(ref.hostView);
        ref.changeDetectorRef.detectChanges();
        if (this.focusOnMount) this.focusSearch();
      }
      disconnectedCallback() {
        this.ref?.destroy();
        this.ref = undefined;
      }
    },
  );
}
