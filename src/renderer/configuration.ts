import { Component, DestroyRef, inject, signal } from "@angular/core";
import { Page, PageModel } from "./page";

interface Line {
  raw: string;
  key?: string;
  value?: string;
  disabled?: string;
}
declare function configLines(text: string, hosts: boolean): Line[];
declare function configText(lines: Line[]): string;
declare function conflicts(lines: Line[]): string[];
interface Snapshot extends PageModel {
  hosts: boolean;
  save: (title: string, text: string) => Promise<void>;
}

@Component({
  selector: "veyra-configuration",
  host: { class: "contents" },
  template: `
    <h1>{{ model.hosts ? "Hosts files" : "SSH configuration" }}</h1>
    <p>
      Edit a copy. Nothing runs or modifies system files. Export a new file from
      the saved record. The first 200 recognized lines have visual controls.
    </p>
    <input
      #name
      placeholder="Snapshot name"
      aria-label="Snapshot name"
      [value]="model.hosts ? 'Hosts snapshot' : 'SSH configuration'"
      autocomplete="off"
      spellcheck="false"
    />
    <div class="row">
      <input hidden type="file" #file (change)="load(file)" />
      <button (click)="file.click()" [disabled]="busy()">Open file</button>
      <button (click)="append(raw)">
        {{ model.hosts ? "Add mapping" : "Add host" }}
      </button>
      <button (click)="review()" [disabled]="!!error()">Review changes</button>
    </div>
    <textarea
      #raw
      placeholder="Configuration text"
      aria-label="Configuration text"
      spellcheck="false"
      autocomplete="off"
      [value]="text()"
      (input)="edit(raw.value)"
    ></textarea>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
    @if (diff()) {
      <strong>{{ warnings }}</strong>
      <pre>{{ diff() }}</pre>
      <button class="primary" [disabled]="busy()" (click)="save(name.value)">
        Save encrypted snapshot
      </button>
    }
    <h2>{{ model.hosts ? "Mappings" : "Directives" }}</h2>
    @for (line of rows(); track line) {
      <div class="row">
        <input
          [attr.aria-label]="model.hosts ? 'Address' : 'Directive'"
          [value]="line.key"
          #key
          (input)="line.key = key.value; sync()"
          autocomplete="off"
          spellcheck="false"
        />
        <input
          [attr.aria-label]="model.hosts ? 'Hostnames' : 'Arguments'"
          [value]="line.value"
          #value
          (input)="line.value = value.value; sync()"
          autocomplete="off"
          spellcheck="false"
        />
        <button (click)="remove(line)">Remove</button>
        @if (model.hosts) {
          <button (click)="line.disabled = line.disabled ? '' : '# '; sync()">
            {{ line.disabled ? "Enable" : "Disable" }}
          </button>
        }
      </div>
    }
  `,
})
export class Configuration extends Page<Snapshot> {
  private destroyed = inject(DestroyRef);
  private original = "";
  private lines: Line[] = [];
  private ending = "\n";
  readonly rows = signal<Line[]>([]);
  readonly text = signal("");
  readonly error = signal("");
  readonly diff = signal("");
  warnings = "";
  load(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    return this.perform(async () => {
      if (file.size > 1000000) throw Error();
      const source = new TextDecoder("utf-8", {
        fatal: true,
        ignoreBOM: true,
      }).decode(await file.arrayBuffer());
      if (this.destroyed.destroyed) return;
      configLines(source, this.model.hosts);
      this.original = source;
      this.ending = source.includes("\r\n") ? "\r\n" : "\n";
      this.parse(source);
    });
  }
  edit(text: string) {
    this.parse(text.replaceAll("\n", this.ending));
  }
  parse(text: string) {
    this.text.set(text);
    this.diff.set("");
    try {
      this.lines = configLines(text, this.model.hosts);
      this.rows.set(this.lines.filter((x) => x.key).slice(0, 200));
      this.error.set("");
    } catch {
      this.lines = [];
      this.rows.set([]);
      this.error.set("Use at most 10,000 lines and 1 MB.");
    }
  }
  sync() {
    this.text.set(configText(this.lines));
    this.diff.set("");
  }
  remove(line: Line) {
    this.lines.splice(this.lines.indexOf(line), 1);
    this.parse(configText(this.lines));
  }
  append(raw: HTMLTextAreaElement) {
    const example = this.model.hosts
      ? "127.0.0.1 example.test\n"
      : "Host lab\n  HostName example.test\n  Port 22\n";
    this.parse(
      (
        raw.value +
        (raw.value && !raw.value.endsWith("\n") ? "\n" : "") +
        example
      ).replaceAll("\n", this.ending),
    );
  }
  review() {
    const before = this.original.split(/\r?\n/),
      after = this.text().split(/\r?\n/),
      changes = [];
    for (let i = 0; i < Math.max(before.length, after.length); i++) {
      if (before[i] === after[i]) continue;
      if (i < before.length) changes.push("- " + before[i]);
      if (i < after.length) changes.push("+ " + after[i]);
    }
    this.warnings = this.model.hosts ? conflicts(this.lines).join(" · ") : "";
    this.diff.set(changes.join("\n") || "No changes");
  }
  save(name: string) {
    if (this.diff() && !this.error())
      return this.perform(() => this.model.save(name, this.text()));
  }
}
