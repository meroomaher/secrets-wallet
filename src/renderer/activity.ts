import {
  Component,
  ElementRef,
  inject,
  ChangeDetectorRef,
} from "@angular/core";
import { Command } from "./command";
import type { Entry } from "./overview";
import { Page, PageModel } from "./page";

interface RecentModel extends PageModel {
  items: Entry[];
  clear: () => void;
  browse: () => void;
  open: (id: string) => void;
}
@Component({
  selector: "veyra-recent",
  imports: [Command],
  host: { class: "contents" },
  template: `
    <small>WORKSPACE / ACTIVITY</small>
    <h1>Recently Used</h1>
    <p>
      Up to 30 records opened this session, including Quick Access copies.
      Locking clears this list.
    </p>
    @if (model.items.length) {
      <button command="Clear recent activity" (click)="model.clear()"></button>
    }
    @for (item of model.items; track item.id) {
      <div class="box">
        <div class="row">
          <button [command]="item.title" (click)="model.open(item.id)"></button>
          <strong>{{ item.category }}</strong>{{ item.favorite ? "★" : "" }}
        </div>
        <p>{{ description(item) }}</p>
      </div>
    } @empty {
      <div class="box">
        <h2>No recent activity</h2>
        <button command="Browse records" (click)="model.browse()"></button>
      </div>
    }
  `,
})
export class Recent extends Page<RecentModel> {
  description(item: Entry) {
    return [item.collection, item.tags, item.description]
      .filter(Boolean)
      .join(" · ");
  }
}

interface Hit extends Entry {
  fields: { id: string; key: string; file: boolean }[];
}
interface QuickModel extends PageModel {
  profile: string;
  copyAllowed: boolean;
  records: Hit[];
  recent: string[];
  close: () => Promise<void>;
  lock: () => Promise<void>;
  open: (id: string) => Promise<void>;
  copy: (id: string, field: string) => Promise<void>;
}
@Component({
  selector: "veyra-quick",
  host: { class: "contents" },
  imports: [Command],
  template: `
    <article>
      <div class="row">
        <strong>{{ model.profile }}</strong>
        <button command="Close" (click)="perform(model.close)"></button>
        <button command="Lock" (click)="model.lock()"></button>
      </div>
      <input
        placeholder="Quick search"
        aria-label="Quick search"
        #search
        autocomplete="off"
        spellcheck="false"
        (input)="filter(search.value)"
        (keydown)="key($event)"
      />
      <div>
        @for (item of hits; track item.id; let i = $index) {
          <div class="row">
            <button [class.primary]="i === index" (click)="open(item.id)">
              {{ item.favorite ? "★ " : "" }}{{ item.title }}
            </button>
            @if (i === index && model.copyAllowed) {
              @for (field of fields(item); track field.id) {
                <button [disabled]="busy()" (click)="copy(item.id, field.id)">
                  Copy {{ field.key }}
                </button>
              }
            }
          </div>
        } @empty {
          <p>No matching records.</p>
        }
      </div>
    </article>
  `,
})
export class Quick extends Page<QuickModel> {
  private host: HTMLElement = inject(ElementRef).nativeElement;
  private change = inject(ChangeDetectorRef);
  index = 0;
  hits: Hit[] = [];
  ngOnInit() {
    this.filter("");
  }
  ngAfterViewInit() {
    this.host.querySelector("input")?.focus();
  }
  fields(item: Hit) {
    return item.fields.filter((f) => !f.file).slice(0, 8);
  }
  filter(value: string) {
    const term = value.toLowerCase(),
      rank = new Map(this.model.recent.map((id, i) => [id, i]));
    this.index = 0;
    this.hits = this.model.records
      .filter((r) =>
        [
          r.title,
          r.category,
          r.tags,
          r.description,
          ...r.fields.map((f) => f.key),
        ]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .sort(
        (a, b) =>
          (rank.get(a.id) ?? 31) - (rank.get(b.id) ?? 31) ||
          Number(b.favorite) - Number(a.favorite) ||
          b.updated.localeCompare(a.updated),
      )
      .slice(0, 20);
  }
  key(e: KeyboardEvent) {
    if (!this.hits.length) return;
    if (e.key === "Enter") return this.open(this.hits[this.index].id);
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    this.index = Math.max(
      0,
      Math.min(
        this.index + (e.key === "ArrowDown" ? 1 : -1),
        this.hits.length - 1,
      ),
    );
    this.change.detectChanges();
    this.host.querySelector(".primary")?.scrollIntoView({ block: "nearest" });
  }
  open(id: string) {
    return this.perform(() => this.model.open(id));
  }
  copy(id: string, field: string) {
    return this.perform(() => this.model.copy(id, field));
  }
}
