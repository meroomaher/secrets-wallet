import {
  ApplicationRef,
  Component,
  ComponentRef,
  createComponent,
  Directive,
  ElementRef,
  inject,
  input,
} from "@angular/core";

interface Entry {
  id: string;
  title: string;
  category: string;
  favorite: boolean;
  collection: string;
  tags: string;
  description: string;
  expires: string;
  updated: string;
}
const cards = [
  "All secrets",
  "Servers",
  "Favorites",
  "SSH keys",
  "Environment Studio",
] as const;
const shortcuts = [
  "New server",
  "Generate password",
  "Generate SSH key",
  "Create environment",
  "Import .env",
  "Import wallet",
] as const;
type Action =
  | (typeof cards)[number]
  | (typeof shortcuts)[number]
  | "Manage backups"
  | "Security review"
  | "Create first record";
interface Dashboard {
  records: Entry[];
  opened: Entry[];
  wallets: number;
  status: string;
  run: (name: Action) => unknown;
  open: (id: string) => unknown;
}
declare const symbols: Record<string, string>;
declare function glyph(key: string): SVGElement;
declare function notify(message: string): void;

@Directive({ selector: "button[command]" })
class Command {
  command = input.required<string>();
  private button = inject(ElementRef<HTMLButtonElement>).nativeElement;
  ngOnInit() {
    const name = this.command();
    if (Object.hasOwn(symbols, name)) this.button.prepend(glyph(symbols[name]));
    this.button.append(name);
  }
}

@Component({
  selector: "veyra-overview",
  imports: [Command],
  host: { class: "contents" },
  template: `
    <small>WORKSPACE / OVERVIEW</small>
    <h1>Wallet overview</h1>
    <p>
      Encrypted locally · {{ model.wallets }} wallet{{
        model.wallets === 1 ? "" : "s"
      }}
      in this folder · {{ projects }} named environment project{{
        projects === 1 ? "" : "s"
      }}
    </p>
    <div class="row">
      @for (card of stats; track card.name) {
        <div class="box">
          <h1>{{ card.count }}</h1>
          <button
            [command]="card.name"
            (click)="run($event, card.name)"
          ></button>
        </div>
      }
    </div>
    <div class="row shortcuts">
      @for (name of actions; track name) {
        <button [command]="name" (click)="run($event, name)"></button>
      }
    </div>
    <div class="row">
      <strong>{{ model.status }}</strong>
      <button
        command="Manage backups"
        (click)="run($event, 'Manage backups')"
      ></button>
      <button
        command="Security review"
        (click)="run($event, 'Security review')"
      ></button>
    </div>
    @if (due.length) {
      <h2>Expired or due within 30 days</h2>
      @for (item of due; track item.id) {
        <div class="row">
          <strong>{{ item.expires }}</strong><button
            [command]="item.title"
            (click)="run($event, item)"
          ></button>
        </div>
      }
    }
    @if (model.opened.length) {
      <h2>Recently used</h2>
      <div class="row">
        @for (item of model.opened; track item.id) {
          <button [command]="item.title" (click)="run($event, item)"></button>
        }
      </div>
    }
    <h2>Recently modified</h2>
    @for (item of recent; track item.id) {
      <div class="box">
        <div class="row">
          <button [command]="item.title" (click)="run($event, item)"></button
          ><strong>{{ item.category }}</strong
          >{{ item.favorite ? "★" : "" }}
        </div>
        <p>{{ description(item) }}</p>
      </div>
    } @empty {
      <div class="box">
        <h3>Your wallet is empty</h3>
        <p>Start with a template or create a custom secret.</p>
        <button
          class="primary"
          command="Create first record"
          (click)="run($event, 'Create first record')"
        ></button>
      </div>
    }
  `,
})
class Overview {
  model!: Dashboard;
  actions = shortcuts;
  projects = 0;
  stats: { name: (typeof cards)[number]; count: number }[] = [];
  due: Entry[] = [];
  recent: Entry[] = [];
  ngOnInit() {
    const rows = this.model.records;
    const env = rows.filter((x) => x.category === "Environment");
    this.projects = new Set(env.map((x) => x.collection).filter(Boolean)).size;
    const counts = [
      rows.length,
      rows.filter((x) => /server/i.test(x.category)).length,
      rows.filter((x) => x.favorite).length,
      rows.filter((x) => x.category === "SSH key").length,
      env.length,
    ];
    this.stats = cards.map((name, i) => ({ name, count: counts[i] }));
    const cutoff = Date.now() + 30 * 86400000;
    this.due = rows
      .filter((x) => x.expires && Date.parse(x.expires) <= cutoff)
      .sort((a, b) => a.expires.localeCompare(b.expires))
      .slice(0, 10);
    this.recent = rows
      .slice()
      .sort((a, b) => b.updated.localeCompare(a.updated))
      .slice(0, 6);
  }
  description(item: Entry) {
    return [item.collection, item.tags, item.description]
      .filter(Boolean)
      .join(" · ");
  }
  async run(event: Event, target: Action | Entry) {
    const button = event.currentTarget as HTMLButtonElement;
    button.disabled = true;
    try {
      await (typeof target === "string"
        ? this.model.run(target)
        : this.model.open(target.id));
    } catch {
      notify("Unable to complete. Check credentials, input and file limits.");
    } finally {
      button.disabled = false;
    }
  }
}

export function registerOverview(application: Promise<ApplicationRef>) {
  customElements.define(
    "veyra-overview",
    class extends HTMLElement {
      model!: Dashboard;
      private ref?: ComponentRef<Overview>;
      async connectedCallback() {
        const app = await application;
        if (!this.isConnected || this.ref) return;
        const ref = createComponent(Overview, {
          environmentInjector: app.injector,
          hostElement: this,
        });
        this.ref = ref;
        ref.instance.model = this.model;
        app.attachView(ref.hostView);
        ref.changeDetectorRef.detectChanges();
      }
      disconnectedCallback() {
        this.ref?.destroy();
        this.ref = undefined;
      }
    },
  );
}
