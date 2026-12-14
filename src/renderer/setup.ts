import {
  ApplicationRef,
  Component,
  ComponentRef,
  createComponent,
  Directive,
  ElementRef,
  inject,
  input,
  ChangeDetectorRef,
} from "@angular/core";
import { Command } from "./command";

type Mode = "create" | "unlock" | "restore";
interface SetupModel {
  mode: Mode;
  unavailable: boolean;
  wallets: boolean;
  location: string;

  version: string;
  fields: {
    storage: HTMLElement[];
    identity: HTMLElement[];
    factors: HTMLElement[];
    recovery: HTMLElement[];
    desktop: HTMLElement[];
    unlock: HTMLElement[];
    verify: HTMLElement[];
  };
  themes: () => HTMLElement;
  submit: HTMLButtonElement;
  validate: (step: number) => boolean;
  switchMode: (mode: Mode) => void;
  retry: () => void;
  clear: () => void;
}

// Keep native controls across Back/Continue without copying password values into Angular state.
@Directive({ selector: "ng-container[controls]" })
class Controls {
  controls = input.required<HTMLElement[]>();
  private anchor = inject(ElementRef<Comment>).nativeElement;
  ngOnInit() {
    this.anchor.before(...this.controls());
  }
  ngOnDestroy() {
    for (const field of this.controls()) field.remove();
  }
}

@Component({
  selector: "section[is=veyra-setup]",
  imports: [Controls, Command],
  host: {
    "(keydown.enter)": "enter($event)",
    "[attr.role]": "model.unavailable?'alert':null",
  },
  template: `
    <div class="row">
      <img src="icon.png" width="58" alt="" />
      <h1>Veyra</h1>
    </div>
    <p>Your infrastructure. Your secrets. Your control.</p>
    <small>{{ titles[model.mode] }}</small>
    @if (model.unavailable) {
      <strong
        >Storage unavailable. Reconnect the drive or choose another
        folder.</strong
      >
      <button
        class="primary"
        command="Retry storage"
        (click)="model.retry()"
      ></button>
      <ng-container [controls]="model.fields.storage" />
    } @else if (model.mode === "create") {
      <small>STEP {{ step + 1 }} OF {{ steps.length }}</small>
      <h2>{{ steps[step] }}</h2>
      <div>
        @switch (step) {
          @case (0) {
            <p>
              Create a local encrypted wallet on this device. Open an existing
              encrypted copy with Import backup.
            </p>
            <ng-container [controls]="model.fields.storage" />
            <small>WALLET NAME</small>
            <ng-container [controls]="model.fields.identity" />
          }
          @case (1) {
            <ng-container [controls]="model.fields.factors" />
            <p>
              Use a unique passphrase of at least 12 characters. Store key files
              separately. RSA requires a dedicated unencrypted PKCS#8 private
              key. Combined mode requires both factors.
            </p>
          }
          @case (2) {
            <p>
              Lost authentication factors cannot be recovered. Automatic
              versions protect against mistakes. Keep a separate encrypted
              backup off this device.
            </p>
            <ng-container [controls]="model.fields.recovery" />
            <p>
              Trusted Workspace shows all values and disables idle locking and
              clipboard expiry.
            </p>
          }
          @case (3) {
            <div class="row">
              <span>Theme</span><ng-container [controls]="[themeControl]" />
            </div>
            <ng-container [controls]="model.fields.desktop" />
            <p>Wallet storage · {{ model.location }}</p>
          }
        }
      </div>
      <div class="row">
        @if (step) {
          <button command="Back" (click)="move(-1)"></button>
        }
        @if (step === steps.length - 1) {
          <ng-container [controls]="[model.submit]" />
        } @else {
          <button class="primary" command="Continue" (click)="move(1)"></button>
        }
      </div>
      <hr />
      <div class="row">
        <button command="Import backup" (click)="switchTo('restore')"></button>
        @if (model.wallets) {
          <button
            command="Unlock existing"
            (click)="switchTo('unlock')"
          ></button>
        }
      </div>
    } @else {
      <ng-container [controls]="model.fields.storage" />
      <ng-container [controls]="model.fields.unlock" />
      @if (model.mode === "restore") {
        <p>
          Verify a file without restoring it, or choose an encrypted wallet to
          restore as a new copy. Use its original authentication factors.
        </p>
        <ng-container [controls]="model.fields.verify" />
      }
      <ng-container [controls]="[model.submit]" />
      <hr />
      <div class="row">
        <ng-container [controls]="[themeControl]" />
        @if (model.mode !== "unlock" && model.wallets) {
          <button
            command="Unlock existing"
            (click)="switchTo('unlock')"
          ></button>
        }
        <button command="New wallet" (click)="switchTo('create')"></button>
        @if (model.mode !== "restore") {
          <button
            command="Import backup"
            (click)="switchTo('restore')"
          ></button>
        }
      </div>
      <small>AURORAS TECHNOLOGIES / {{ model.version }}</small>
    }
  `,
})
class Setup {
  private theme?: HTMLElement;
  get themeControl() {
    return (this.theme ??= this.model.themes());
  }
  model!: SetupModel;
  readonly titles = {
    create: "NEW ENCRYPTED WALLET",
    unlock: "UNLOCK WALLET",
    restore: "RESTORE AS A NEW WALLET",
  };
  readonly steps = [
    "Your workspace",
    "Protect your wallet",
    "Recovery and privacy",
    "Desktop preferences",
  ];
  step = 0;
  private host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private changes = inject(ChangeDetectorRef);
  focusStep() {
    if (this.model.mode === "create" && !this.model.unavailable)
      this.host
        .querySelector<HTMLElement>(
          this.step === 0 ? 'input[placeholder="Wallet name"]' : "input,select",
        )
        ?.focus();
  }
  move(direction: 1 | -1) {
    if (
      this.model.submit.disabled ||
      (direction === 1 && !this.model.validate(this.step))
    )
      return;
    this.step += direction;
    this.changes.detectChanges();
    this.focusStep();
  }
  switchTo(mode: Mode) {
    if (!this.model.submit.disabled) this.model.switchMode(mode);
  }
  enter(event: Event) {
    if (
      !(event.target instanceof HTMLInputElement) ||
      (event instanceof KeyboardEvent && event.isComposing) ||
      this.model.unavailable ||
      this.model.mode === "restore"
    )
      return;
    event.preventDefault();
    if (this.model.mode === "create" && this.step < this.steps.length - 1)
      this.move(1);
    else this.model.submit.click();
  }
  ngOnDestroy() {
    this.model.clear();
  }
}

export function registerSetup(application: Promise<ApplicationRef>) {
  customElements.define(
    "veyra-setup",
    class extends HTMLElement {
      model!: SetupModel;
      private ref?: ComponentRef<Setup>;
      async connectedCallback() {
        const app = await application;
        if (!this.isConnected || this.ref) return;
        const ref = createComponent(Setup, {
          environmentInjector: app.injector,
          hostElement: this,
        });
        this.ref = ref;
        ref.instance.model = this.model;
        app.attachView(ref.hostView);
        ref.changeDetectorRef.detectChanges();
        ref.instance.focusStep();
      }
      disconnectedCallback() {
        this.ref?.destroy();
        this.ref = undefined;
      }
    },
    { extends: "section" },
  );
}
