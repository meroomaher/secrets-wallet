import {
  Component,
  ElementRef,
  inject,
  OnDestroy,
  viewChild,
  signal,
} from "@angular/core";
import { Command } from "./command";
import { Page, PageModel } from "./page";

interface GeneratorModel extends PageModel {
  generate: (kind: string, length: number) => Promise<string>;
  copy: () => Promise<void>;
  save: (kind: string, value: string) => void;
  canCopy: boolean;
  timeout: number;
}

@Component({
  selector: "veyra-generator",
  host: { class: "contents" },
  imports: [Command],
  template: `
    <h1>Generators</h1>
    <p>12–128 characters for passwords or bytes for encoded output.</p>
    <div class="row">
      <select #kind aria-label="Generator type">
        @for (type of kinds; track type) {
          <option>{{ type }}</option>
        }
      </select>
      <input
        #length
        type="number"
        placeholder="Length"
        aria-label="Length"
        value="32"
        autocomplete="off"
      />
      <button
        class="primary"
        command="Generate"
        [disabled]="busy()"
        (click)="generate(kind.value, length.valueAsNumber)"
      ></button>
    </div>
    <div>
      @if (result) {
        <div class="box">
          <pre>{{ result }}</pre>
          <button
            command="Save as record"
            (click)="model.save(generatedKind, result)"
          ></button>
        </div>
        @if (model.canCopy) {
          <button
            command="Copy"
            [disabled]="busy()"
            (click)="perform(model.copy)"
          ></button>
        }
      }
    </div>
  `,
})
export class Generator extends Page<GeneratorModel> implements OnDestroy {
  readonly kinds = ["password", "UUID", "hex", "base64", "base64url"];
  generatedKind = "";
  private host: HTMLElement = inject(ElementRef).nativeElement;
  private timer?: number;
  readonly output = signal("");
  get result() {
    return this.output();
  }
  generate(kind: string, length: number) {
    return this.perform(async () => {
      this.clear();
      const value = await this.model.generate(kind, length);
      if (!this.host.isConnected) return;
      this.generatedKind = kind;
      this.output.set(value);
      if (this.model.timeout)
        this.timer = window.setTimeout(() => this.clear(), this.model.timeout);
    });
  }
  clear() {
    window.clearTimeout(this.timer);
    this.output.set("");
  }
  ngOnDestroy() {
    this.clear();
  }
}
interface KeyModel extends PageModel {
  save: (name: string, algorithm: string, pem: string) => Promise<void>;
}
@Component({
  selector: "veyra-ssh",
  host: { class: "contents" },
  imports: [Command],
  template: `
    <h1>SSH key pair</h1>
    <p>
      Imported and generated private keys are protected by the wallet.
      Individual exports have no passphrase.
    </p>
    <input
      #name
      placeholder="Key name"
      aria-label="Key name"
      autocomplete="off"
      spellcheck="false"
    />
    <select #algorithm aria-label="Key algorithm">
      <option>ed25519</option>
      <option>rsa3072</option>
      <option>rsa4096</option>
    </select>
    <textarea
      #pem
      placeholder="Paste private key to import instead"
      aria-label="Paste private key to import instead"
      autocomplete="off"
      spellcheck="false"
    ></textarea>
    <button
      class="primary"
      command="Save key pair"
      [disabled]="busy()"
      (click)="save(name.value, algorithm.value)"
    ></button>
  `,
})
export class SSH extends Page<KeyModel> implements OnDestroy {
  private pem = viewChild<ElementRef<HTMLTextAreaElement>>("pem");
  save(name: string, algorithm: string) {
    return this.perform(() =>
      this.model.save(name, algorithm, this.pem()!.nativeElement.value),
    );
  }
  ngOnDestroy() {
    const field = this.pem();
    if (field) field.nativeElement.value = "";
  }
}
