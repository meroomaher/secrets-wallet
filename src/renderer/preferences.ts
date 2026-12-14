import { Component } from "@angular/core";
import { Command } from "./command";
import { Page, PageModel } from "./page";

interface Preferences extends PageModel {
  version: string;
  conflicts: string[];
}
interface SettingsModel extends Preferences {
  windows: boolean;
  location: string;
  close: string;
  minimize: boolean;
  startup: boolean;
  save: (close: string, minimize: boolean, startup: boolean) => Promise<void>;
}
@Component({
  selector: "veyra-settings",
  host: { class: "contents" },
  imports: [Command],
  template: `
    <h1>Settings</h1>
    <p>Wallet storage · {{ model.location }}</p>
    <label
      >When closing<select #close aria-label="When closing">
        @for (choice of choices; track choice) {
          <option [selected]="model.close === choice">{{ choice }}</option>
        }
      </select></label
    >
    <div class="row">
      Minimize to tray<input
        #min
        type="checkbox"
        aria-label="Minimize to tray"
        [checked]="model.minimize"
      />
    </div>
    @if (model.windows) {
      <div class="row">
        Launch at Windows sign-in<input
          type="checkbox"
          aria-label="Start locked in tray with Windows"
          [checked]="model.startup"
          #startup
          (change)="model.startup = startup.checked"
        />
      </div>
    }
    <button
      class="primary"
      command="Save settings"
      [disabled]="busy()"
      (click)="save(close.value, min.checked)"
    ></button>
    <p>Shortcut conflicts · {{ model.conflicts.join(", ") || "None" }}</p>
    <p>Auroras Technologies · auroras.ae · {{ model.version }}</p>
  `,
})
export class Settings extends Page<SettingsModel> {
  readonly choices = ["ask", "exit", "tray"];
  save(close: string, minimize: boolean) {
    return this.perform(() =>
      this.model.save(close, minimize, this.model.startup),
    );
  }
}
interface HelpModel extends Preferences {
  navigate: (page: string) => void;
}
@Component({
  selector: "veyra-help",
  host: { class: "contents" },
  imports: [Command],
  template: `
    <small>MANAGEMENT / HELP</small>
    <h1>Veyra · {{ model.version }}</h1>
    <p>Auroras Technologies · auroras.ae</p>
    <div class="box">
      <h2>Getting started</h2>
      <p>
        Create a secret with a template or your own field names. Search uses
        unlocked metadata. Recently Used clears when you lock.
      </p>
      <div class="row">
        <button
          command="Create a record"
          (click)="model.navigate('New secret')"
        ></button
        ><button
          command="Switch wallets"
          (click)="model.navigate('Wallets')"
        ></button>
      </div>
    </div>
    <div class="box">
      <h2>Recovery and privacy</h2>
      <p>
        Save a separate encrypted backup. Keep its original authentication
        factors safe. There is no password reset. Lock before ejecting a drive.
        Clipboard history may retain copied values.
      </p>
      <div class="row">
        <button
          command="Review backups"
          (click)="model.navigate('Backups')"
        ></button
        ><button
          command="Review security"
          (click)="model.navigate('Security')"
        ></button>
      </div>
    </div>
    <h2>Keyboard shortcuts</h2>
    <div class="row">
      <strong>Ctrl+K</strong><span>Focus search in the workspace</span>
    </div>
    <h3>Global shortcuts</h3>
    @for (shortcut of shortcuts; track shortcut.chord) {
      <div class="row">
        <strong>{{ shortcut.chord }}</strong><span
          >{{ shortcut.action
          }}{{
            model.conflicts.includes(shortcut.chord) ? " · unavailable" : ""
          }}</span
        >
      </div>
    }
    <h2>Development build</h2>
    <p>
      Use fictional data only. Report security concerns privately to the
      repository owner. Never include credentials or wallet files.
    </p>
    <small
      >Built with Electron, Angular, Tailwind CSS, Node.js, hash-wasm and
      sshpk.</small
    >
  `,
})
export class Help extends Page<HelpModel> {
  readonly shortcuts = Object.entries({
    V: "Open Veyra",
    K: "Quick Access",
    N: "New secret",
    P: "Generators",
    E: "Environment Studio",
    S: "SSH keys",
    L: "Lock all wallets",
  }).map(([key, action]) => ({
    chord: (key === "L" ? "Ctrl+Shift+" : "Ctrl+Alt+") + key,
    action,
  }));
}
