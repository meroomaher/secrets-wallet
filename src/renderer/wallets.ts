import { Component } from "@angular/core";
import { Controls } from "./controls";
import { Command } from "./command";
import { Page, PageModel } from "./page";

interface WalletModel extends PageModel {
  name: string;
  id: string;
  location: string;
  badge: HTMLElement;
  others: string[];
  preferred: string;
  restricted: boolean;
  saveIcon: () => Promise<void>;
  lock: (target: string) => Promise<void>;
  security: () => void;
  duplicate: (name: string) => Promise<void>;
}
@Component({
  selector: "veyra-wallets",
  host: { class: "contents" },
  imports: [Command, Controls],
  template: `
    <small>MANAGEMENT / WALLETS</small>
    <h1>Wallets</h1>
    <div class="box">
      <small>ACTIVE WALLET</small>
      <div class="row">
        <ng-container [controls]="[model.badge]" />
        <h2>{{ model.name }}</h2>
        <button
          command="Save icon"
          [disabled]="busy()"
          (click)="perform(model.saveIcon)"
        ></button>
      </div>
      <p>{{ model.id }}</p>
      <p>{{ model.location }}</p>
      <div class="row">
        <button
          command="Lock and create wallet"
          [disabled]="busy()"
          (click)="lock('create')"
        ></button>
        <button
          command="Lock and import backup"
          [disabled]="busy()"
          (click)="lock('restore')"
        ></button>
        <button
          command="Manage authentication"
          (click)="model.security()"
        ></button>
      </div>
    </div>
    <div class="box">
      <h2>Switch wallet</h2>
      <p>
        Switching locks the current wallet. Other wallet names stay encrypted
        until unlock.
      </p>
      @if (model.others.length) {
        <div class="row">
          <label
            >Destination wallet ID<select
              aria-label="Destination wallet ID"
              #picker
            >
              @for (id of model.others; track id) {
                <option [selected]="id === model.preferred">{{ id }}</option>
              }
            </select></label
          ><button
            class="primary"
            command="Lock and switch"
            [disabled]="busy()"
            (click)="lock(picker.value)"
          ></button>
        </div>
      } @else {
        <small>No other wallets in this folder.</small>
      }
    </div>
    <div class="box">
      <h2>Duplicate wallet</h2>
      <p>
        The copy uses a fresh encryption key and the same portable
        authentication factors. It includes trash, attachments and environment
        history. Windows enrollment, audit history and previous wallet versions
        stay here.
      </p>
      @if (model.restricted) {
        <strong>Maximum Privacy blocks duplication.</strong>
      } @else {
        <div class="row">
          <input
            #name
            placeholder="Name for duplicate"
            aria-label="Name for duplicate"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            class="primary"
            command="Create duplicate"
            [disabled]="busy()"
            (click)="duplicate(name.value)"
          ></button>
        </div>
      }
    </div>
  `,
})
export class Wallets extends Page<WalletModel> {
  lock(target: string) {
    return this.perform(() => this.model.lock(target));
  }
  duplicate(name: string) {
    return this.perform(() => this.model.duplicate(name));
  }
}

interface RecoveryModel extends PageModel {
  status: string;
  dates: string[];
  backup: HTMLElement | null;
  security: () => void;
  lock: () => Promise<void>;
}
@Component({
  selector: "veyra-backups",
  host: { class: "contents" },
  imports: [Command, Controls],
  template: `
    <small>MANAGEMENT / RECOVERY</small>
    <h1>Backups</h1>
    <div class="box">
      <h2>Independent encrypted copy</h2>
      <p>
        Save a new file on a separate drive. Keep the original authentication
        factors safe. Windows account access does not transfer.
      </p>
      @if (model.backup) {
        <ng-container [controls]="[model.backup]" />
      } @else {
        <strong>Maximum Privacy blocks export.</strong>
      }
    </div>
    <div class="box">
      <h2>Automatic versions</h2>
      <strong>{{ model.status }}</strong>
      <p>
        Previous snapshots share this wallet’s storage. These dates come from
        filenames and have not been verified.
      </p>
      <button
        command="Change retention in Security"
        (click)="model.security()"
      ></button>
    </div>
    <h2>Verify or restore</h2>
    <p>
      Lock the wallet and choose Import backup to verify an external file.
      Choose Previous versions on the unlock screen to restore a local snapshot.
      Restoration creates a separate wallet.
    </p>
    <button
      command="Lock for recovery"
      [disabled]="busy()"
      (click)="perform(model.lock)"
    ></button>
    @if (model.dates.length) {
      <h3>Latest local versions</h3>
      <ol>
        @for (date of model.dates; track $index) {
          <li>{{ date }}</li>
        }
      </ol>
    }
  `,
})
export class Backups extends Page<RecoveryModel> {}

interface TransferModel extends PageModel {
  lock: () => Promise<void>;
  protection: HTMLElement[];
  passwords: HTMLElement[];
  actions: HTMLElement[];
}
@Component({
  selector: "veyra-transfers",
  host: { class: "contents" },
  imports: [Command, Controls],
  template: `
    <small>MANAGEMENT / TRANSFER</small>
    <h1>Import and Export</h1>
    <div class="box">
      <h2>Import an encrypted wallet</h2>
      <p>
        Lock first, then verify or restore an .aurvault file as a separate
        wallet. The current wallet stays unchanged.
      </p>
      <button
        command="Lock and choose wallet"
        [disabled]="busy()"
        (click)="perform(model.lock)"
      ></button>
    </div>
    @if (model.actions.length) {
      <h2>Export the full wallet</h2>
      <p>
        Includes trash, attachments and history. Choose new protection for an
        encrypted copy. Encrypted backup keeps the current portable factors.
        JSON exposes all values and cannot be imported here.
      </p>
      <ng-container [controls]="model.protection" />
      <div class="row"><ng-container [controls]="model.passwords" /></div>
      <ng-container [controls]="model.actions" />
    } @else {
      <strong>Maximum Privacy blocks exports.</strong>
    }
  `,
})
export class Transfers extends Page<TransferModel> {}
