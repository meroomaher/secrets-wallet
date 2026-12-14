import {
  ApplicationRef,
  Component,
  ComponentRef,
  createComponent,
  Type,
  signal,
} from "@angular/core";
import { Command } from "./command";
import { Controls } from "./controls";

interface Model {
  failure: () => void;
  dispose: () => void;
}
interface DetailModel extends Model {
  title: string;
  description: string;
  expires: string;
  trash: boolean;
  environment: boolean;
  fields: HTMLElement[];
  canReveal: boolean;
  edit: () => void;
  action: (
    op: "duplicate" | "attach" | "trash" | "restoreRecord" | "purge",
  ) => Promise<void>;
  editEnvironment: () => Promise<void>;
  template: (name: string) => Promise<void>;
  reveal: () => Promise<void>;
  hide: () => void;
}
interface EditorModel extends Model {
  editing: boolean;
  templates: { name: string; custom: boolean }[];
  preset: number;
  choose: (index: number) => void;
  remove: (index: number) => Promise<void>;
  heading: HTMLElement[];
  description: HTMLElement;
  organization: HTMLElement[];
  expires: HTMLElement;
  favorite: HTMLElement;
  list: HTMLElement;
  add: () => void;
  save: () => Promise<void>;
  cancel: () => void;
}

abstract class Screen<M extends Model> {
  model!: M;
  readonly pending = signal(false);
  async perform(operation: () => Promise<void>) {
    if (this.pending()) return;
    this.pending.set(true);
    try {
      await operation();
    } catch {
      this.model.failure();
    } finally {
      this.pending.set(false);
    }
  }
}

@Component({
  selector: "veyra-detail",
  imports: [Command, Controls],
  host: { class: "contents" },
  template: `
    <h1>{{ model.title }}</h1>
    <p>{{ model.description }}</p>
    @if (model.expires) {
      <p>Expires {{ model.expires }}</p>
    }
    @if (model.trash) {
      <button
        command="Restore"
        [disabled]="pending()"
        (click)="act('restoreRecord')"
      ></button>
      <button
        command="Delete permanently"
        [disabled]="pending()"
        (click)="purge()"
      ></button>
    } @else {
      <div class="row">
        <button command="Edit" (click)="model.edit()"></button>
        <button
          command="Duplicate"
          [disabled]="pending()"
          (click)="act('duplicate')"
        ></button>
        <button
          command="Attach file"
          [disabled]="pending()"
          (click)="act('attach')"
        ></button>
        <button
          command="Move to trash"
          [disabled]="pending()"
          (click)="act('trash')"
        ></button>
        @if (model.environment) {
          <button
            command="Edit environment"
            [disabled]="pending()"
            (click)="perform(model.editEnvironment)"
          ></button>
        }
        @if (model.canReveal) {
          <button
            command="Reveal all"
            [disabled]="pending()"
            (click)="perform(model.reveal)"
          ></button>
          <button command="Hide all" (click)="model.hide()"></button>
        }
      </div>
      <details>
        <summary>Save as reusable template</summary>
        <p>Only the category and text field names are saved.</p>
        <div class="row">
          <input
            #name
            placeholder="Template name"
            aria-label="Template name"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            command="Save template"
            [disabled]="pending()"
            (click)="saveTemplate(name.value)"
          ></button>
        </div>
      </details>
      <ng-container [controls]="model.fields" />
    }
  `,
})
class Detail extends Screen<DetailModel> {
  act(op: Parameters<DetailModel["action"]>[0]) {
    return this.perform(() => this.model.action(op));
  }
  purge() {
    if (confirm("Permanently delete this record?")) this.act("purge");
  }
  saveTemplate(name: string) {
    return this.perform(() => this.model.template(name));
  }
}

@Component({
  selector: "veyra-editor",
  imports: [Command, Controls],
  host: { class: "contents" },
  template: `
    <h1>{{ model.editing ? "Edit record" : "New secret" }}</h1>
    @if (model.templates.length) {
      <label
        >Template<select
          aria-label="Template"
          #picker
          (change)="choose(picker.selectedIndex)"
        >
          @for (item of model.templates; track $index) {
            <option [selected]="$index === index">{{ item.name }}</option>
          }
        </select></label
      >
      <button
        command="Remove template"
        [hidden]="!model.templates[index].custom"
        [disabled]="pending()"
        (click)="remove()"
      ></button>
    }
    <div class="row"><ng-container [controls]="model.heading" /></div>
    <ng-container [controls]="[model.description]" />
    <div class="row"><ng-container [controls]="model.organization" /></div>
    <label>Expiration date<ng-container [controls]="[model.expires]" /></label>
    <div class="row">
      Favorite<ng-container [controls]="[model.favorite]" />
    </div>
    <ng-container [controls]="[model.list]" />
    <div class="row">
      <button command="Add field" (click)="model.add()"></button>
      <button
        class="primary"
        command="Save record"
        [disabled]="pending()"
        (click)="perform(model.save)"
      ></button>
      <button command="Cancel" (click)="model.cancel()"></button>
    </div>
  `,
})
class Editor extends Screen<EditorModel> {
  index = 0;
  ngOnInit() {
    this.index = this.model.preset;
  }
  choose(index: number) {
    this.index = index;
    this.model.choose(index);
  }
  remove() {
    return this.perform(() => this.model.remove(this.index));
  }
}

export function registerRecords(app: Promise<ApplicationRef>) {
  function register<M extends Model>(name: string, component: Type<Screen<M>>) {
    customElements.define(
      name,
      class extends HTMLElement {
        model!: M;
        private ref?: ComponentRef<Screen<M>>;
        async connectedCallback() {
          const application = await app;
          if (!this.isConnected || this.ref) return;
          const ref = createComponent(component, {
            environmentInjector: application.injector,
            hostElement: this,
          });
          this.ref = ref;
          ref.instance.model = this.model;
          application.attachView(ref.hostView);
          ref.changeDetectorRef.detectChanges();
        }
        disconnectedCallback() {
          this.model.dispose();
          this.ref?.destroy();
          this.ref = undefined;
        }
      },
    );
  }
  register("veyra-detail", Detail);
  register("veyra-editor", Editor);
}
