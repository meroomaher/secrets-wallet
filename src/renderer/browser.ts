import {
  ApplicationRef,
  Component,
  ComponentRef,
  createComponent,
  signal,
} from "@angular/core";
import { Command } from "./command";
import type { Entry } from "./overview";

interface Item extends Entry {
  trash: boolean;
  names: string[];
}
type Operation = "New environment" | "Import .env" | "Generate or import key";
type Organization = "collection" | "tag";
interface BrowserModel {
  scope: string;
  query: string;
  records: Item[];
  open: (id: string) => void;
  run: (operation: Operation) => unknown;
  organize: (ids: string[], kind: Organization, value: string) => Promise<void>;
  failure: () => void;
}

function rank(item: Item, term: string) {
  if (!term) return 0;
  const title = item.title.toLowerCase();
  if (title === term) return 4;
  if (title.startsWith(term)) return 3;
  if (title.includes(term)) return 2;
  return [
    item.description,
    item.collection,
    item.category,
    item.tags,
    ...item.names,
  ]
    .join(" ")
    .toLowerCase()
    .includes(term)
    ? 1
    : -1;
}

function inScope(item: Item, scope: string) {
  if (item.trash !== (scope === "Trash")) return false;
  switch (scope) {
    case "Favorites":
      return item.favorite;
    case "Servers":
      return /server/i.test(item.category);
    case "Environment Studio":
      return item.category === "Environment";
    case "SSH keys":
      return item.category === "SSH key";
    default:
      return true;
  }
}

@Component({
  selector: "veyra-browser",
  imports: [Command],
  host: { class: "contents" },
  template: `
    <h1>{{ model.scope }}</h1>
    @if (model.scope === "Environment Studio") {
      <button
        class="primary"
        command="New environment"
        (click)="run('New environment')"
      ></button>
      <button
        command="Import .env"
        [disabled]="busy()"
        (click)="run('Import .env')"
      ></button>
    } @else if (model.scope === "SSH keys") {
      <button
        class="primary"
        command="Generate or import key"
        (click)="run('Generate or import key')"
      ></button>
    }
    <div class="row">
      <label
        >Category filter<select
          aria-label="Category filter"
          #category
          (change)="categoryIndex = category.selectedIndex; filter()"
        >
          <option>All categories</option>
          @for (name of categories; track name) {
            <option>{{ name }}</option>
          }
        </select></label
      >
      <label
        >{{ collectionLabel
        }}<select
          [attr.aria-label]="collectionLabel"
          #collection
          (change)="collectionIndex = collection.selectedIndex; filter()"
        >
          <option>All collections</option>
          <option>Unfiled</option>
          @for (path of paths; track path) {
            <option>{{ path }}</option>
          }
        </select></label
      >
      <label
        >Order<select
          aria-label="Order"
          #order
          (change)="sort = order.selectedIndex; filter()"
        >
          <option>Best match</option>
          <option>Title</option>
          <option>Last modified</option>
        </select></label
      >
      <label
        >Layout<select
          aria-label="Layout"
          #layout
          (change)="grid = layout.selectedIndex === 1; filter()"
        >
          <option>List</option>
          <option>Grid</option>
        </select></label
      >
    </div>
    <div>
      @if (selected.size) {
        <div class="row">
          <b>{{ selected.size }} selected</b>
          <input
            #value
            autocomplete="off"
            spellcheck="false"
            placeholder="Collection path or tag"
            aria-label="Collection path or tag"
          />
          <button
            command="Move to collection"
            [disabled]="busy()"
            (click)="apply('collection', value.value)"
          ></button>
          <button
            command="Add tag"
            [disabled]="busy()"
            (click)="apply('tag', value.value)"
          ></button>
        </div>
      }
    </div>
    <div [class.record-grid]="grid">
      @for (item of visible; track item.id) {
        <div class="box">
          <div class="row">
            @if (!item.trash) {
              <input
                type="checkbox"
                [attr.aria-label]="'Select ' + item.title"
                [checked]="selected.has(item.id)"
                #mark
                (change)="select(item.id, mark.checked)"
              />
            }
            <button
              [command]="item.title"
              (click)="model.open(item.id)"
            ></button>
            <strong>{{ item.category }}</strong>{{ item.favorite ? "★" : "" }}
          </div>
          <p>{{ description(item) }}</p>
        </div>
      } @empty {
        <p>No matching records.</p>
      }
      @if (visible.length < matches.length) {
        <button command="Load more" (click)="more()"></button>
      }
    </div>
  `,
})
class Browser {
  model!: BrowserModel;
  categories: string[] = [];
  paths: string[] = [];
  categoryIndex = 0;
  collectionIndex = 0;
  sort = 0;
  grid = false;
  collectionLabel = "Collection filter";
  readonly selected = new Set<string>();
  readonly busy = signal(false);
  private ranked: { item: Item; score: number }[] = [];
  matches: Item[] = [];
  visible: Item[] = [];
  ngOnInit() {
    const { scope, query, records } = this.model;
    if (scope === "Environment Studio") this.collectionLabel = "Project filter";
    const term = query.trim().toLowerCase();
    const paths = new Set<string>(),
      categories = new Set<string>();
    for (const item of records) {
      if (!inScope(item, scope)) continue;
      categories.add(item.category);
      if (item.collection) {
        const parts = item.collection.split("/");
        for (let i = 1; i <= parts.length; i++)
          paths.add(parts.slice(0, i).join("/"));
      }
      const score = rank(item, term);
      if (score >= 0) this.ranked.push({ item, score });
    }
    this.categories = [...categories].sort();
    this.paths = [...paths].sort();
    this.filter();
  }
  filter() {
    this.selected.clear();
    const path = this.paths[this.collectionIndex - 2];
    this.matches = this.ranked
      .filter(({ item }) => {
        if (
          this.categoryIndex &&
          item.category !== this.categories[this.categoryIndex - 1]
        )
          return false;
        if (this.collectionIndex === 1) return !item.collection;
        return (
          this.collectionIndex === 0 ||
          item.collection === path ||
          item.collection.startsWith(path + "/")
        );
      })
      .sort((a, b) =>
        this.sort === 0
          ? b.score - a.score
          : this.sort === 1
            ? a.item.title.localeCompare(b.item.title)
            : b.item.updated.localeCompare(a.item.updated),
      )
      .map((x) => x.item);
    this.visible = this.matches.slice(0, 50);
  }
  more() {
    this.visible = this.matches.slice(0, this.visible.length + 50);
  }
  description(item: Item) {
    return [item.collection, item.tags, item.description]
      .filter(Boolean)
      .join(" · ");
  }
  select(id: string, checked: boolean) {
    if (checked) this.selected.add(id);
    else this.selected.delete(id);
  }
  run(operation: Operation) {
    return this.perform(() => this.model.run(operation));
  }
  apply(kind: Organization, value: string) {
    const ids = [...this.selected];
    return this.perform(() => this.model.organize(ids, kind, value));
  }
  private async perform(work: () => unknown) {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await work();
    } catch {
      this.model.failure();
    } finally {
      this.busy.set(false);
    }
  }
}

export function registerBrowser(application: Promise<ApplicationRef>) {
  customElements.define(
    "veyra-browser",
    class extends HTMLElement {
      model!: BrowserModel;
      private ref?: ComponentRef<Browser>;
      async connectedCallback() {
        const app = await application;
        if (!this.isConnected || this.ref) return;
        const ref = createComponent(Browser, {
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
