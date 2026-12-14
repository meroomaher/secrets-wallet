import { Component } from "@angular/core";
import { Controls } from "./controls";
import { Command } from "./command";
import { Page, PageModel } from "./page";

interface Timers {
  idle: number;
  clip: number;
  reveal: number;
}
interface SecurityModel extends PageModel {
  profile: string;
  level: number;
  temporary: boolean;
  method: string;
  name: string;
  retention: number;
  windows: boolean;
  enrolled: boolean;
  policy: Timers;
  review: HTMLElement[];
  authentication: HTMLElement[];
  exports: HTMLElement[];
  timers: (value: Timers) => Promise<void>;
  trust: (duration: number | "session") => Promise<void>;
  end: () => Promise<void>;
  enroll: () => Promise<void>;
  rename: (value: string) => Promise<void>;
  retain: (count: number) => Promise<void>;
}
@Component({
  selector: "veyra-security",
  host: { class: "contents" },
  imports: [Controls, Command],
  template: `
    <h1>Security</h1>
    <ng-container [controls]="model.review" />
    <strong>{{ model.profile }}</strong>
    <p>{{ model.method }} · AES-256-GCM</p>
    <p>
      Old backups keep their original passwords. Restore from the locked screen.
    </p>
    <ng-container [controls]="model.authentication" />
    @if (model.level > 0) {
      <h3>Privacy timers</h3>
      <p>
        Set shorter limits for this profile. Maximums are {{ max.idle }} minutes
        idle, {{ max.clip }} seconds clipboard{{
          max.reveal ? ", " + max.reveal + " seconds reveal." : "."
        }}
      </p>
      <div class="row">
        <label
          >Idle minutes<input
            #idle
            type="number"
            min="1"
            [max]="max.idle"
            placeholder="Idle minutes"
            [value]="model.policy.idle"
        /></label>
        <label
          >Clipboard seconds<input
            #clip
            type="number"
            min="1"
            [max]="max.clip"
            placeholder="Clipboard seconds"
            [value]="model.policy.clip"
        /></label>
        <label [hidden]="!max.reveal"
          >Reveal seconds<input
            #reveal
            type="number"
            min="1"
            [max]="max.reveal"
            placeholder="Reveal seconds"
            [value]="model.policy.reveal"
        /></label>
      </div>
      <button
        command="Save timers"
        [disabled]="busy()"
        (click)="
          timers(idle.valueAsNumber, clip.valueAsNumber, reveal.valueAsNumber)
        "
      ></button>
      <h3>Temporary Trusted Workspace</h3>
      <p>
        Shows all values and disables automatic clipboard clearing and idle
        lock. Timed access ends by locking this wallet. The title bar selector
        changes your saved profile.
      </p>
      <div class="row">
        <select #duration aria-label="Trusted duration">
          <option>5 minutes</option>
          <option selected>15 minutes</option>
          <option>60 minutes</option>
          <option>Until lock or restart</option>
        </select>
        <button
          command="Start temporary access"
          [disabled]="busy()"
          (click)="trust(duration.selectedIndex)"
        ></button>
      </div>
    } @else if (model.temporary) {
      <button
        command="End temporary access"
        [disabled]="busy()"
        (click)="perform(model.end)"
      ></button>
    }
    @if (model.windows) {
      <h3>Windows account access</h3>
      <p>
        Optional local unlock for this signed-in account. No Hello verification.
        Keep portable factors for recovery and sensitive actions. Changing
        authentication or rotating the encryption key revokes access.
      </p>
      @if (model.enrolled) {
        <strong
          >Account file present. Rotate the encryption key to revoke.</strong
        >
      } @else {
        <button
          command="Enroll Windows account"
          [disabled]="busy()"
          (click)="perform(model.enroll)"
        ></button>
      }
    }
    <div class="row">
      <input
        #name
        placeholder="Wallet name"
        aria-label="Wallet name"
        [value]="model.name"
        autocomplete="off"
        spellcheck="false"
      />
      <button
        command="Rename wallet"
        [disabled]="busy()"
        (click)="rename(name.value)"
      ></button>
    </div>
    <h3>Automatic encrypted backups</h3>
    <p>
      Keep previous versions on this device before each change. Zero stops
      backups. Existing copies remain recoverable using their old passwords.
    </p>
    <div class="row">
      <select #count aria-label="Versions to retain">
        @for (n of counts; track n) {
          <option [selected]="model.retention === n">{{ n }}</option>
        }
      </select>
      <button
        command="Set retention"
        [disabled]="busy()"
        (click)="retain(count.value)"
      ></button>
    </div>
    <ng-container [controls]="model.exports" />
  `,
})
export class Security extends Page<SecurityModel> {
  readonly counts = [0, 3, 10, 30];
  readonly limits = [
    { idle: 0, clip: 0, reveal: 0 },
    { idle: 60, clip: 120, reveal: 0 },
    { idle: 10, clip: 30, reveal: 15 },
    { idle: 2, clip: 15, reveal: 15 },
    { idle: 1, clip: 5, reveal: 15 },
  ];
  get max() {
    return this.limits[this.model.level];
  }
  timers(idle: number, clip: number, reveal: number) {
    return this.perform(() =>
      this.model.timers({ idle, clip, reveal: this.max.reveal ? reveal : 0 }),
    );
  }
  trust(index: number) {
    const durations = [5, 15, 60, "session"] as const;
    return this.perform(() => this.model.trust(durations[index]));
  }
  rename(value: string) {
    return this.perform(() => this.model.rename(value));
  }
  retain(value: string) {
    return this.perform(() => this.model.retain(Number(value)));
  }
}
