import { Component } from "@angular/core";
import { Controls } from "./controls";
import { Command } from "./command";
import { Page, PageModel } from "./page";

interface StudioModel extends PageModel {
  meta: HTMLElement[];
  diagnostics: HTMLElement[];
  raw: HTMLTextAreaElement;
  comments: HTMLInputElement;
  compare: HTMLElement;
  preview: HTMLElement;
  inputs: HTMLElement[];
  rows: HTMLElement;
  save: () => Promise<void>;
  example: () => void;
  add: () => void;
}
@Component({
  selector: "veyra-studio",
  host: { class: "contents" },
  imports: [Command, Controls],
  template: `
    <h1>Environment Studio</h1>
    <p>Editor shows plaintext. Review comments before sharing examples.</p>
    <div class="studio-meta"><ng-container [controls]="model.meta" /></div>
    <ng-container [controls]="model.diagnostics" />
    <details class="raw-editor">
      <summary>Raw dotenv</summary>
      <div class="studio-source"><ng-container [controls]="[model.raw]" /></div>
    </details>
    <div class="row">
      Keep reviewed comments<ng-container [controls]="[model.comments]" />
    </div>
    <div class="row">
      <button
        class="primary"
        command="Save environment"
        [disabled]="busy()"
        (click)="perform(model.save)"
      ></button>
      <ng-container [controls]="[model.compare]" />
      <button
        command="Preview example"
        (click)="perform(model.example)"
      ></button>
    </div>
    <ng-container [controls]="[model.preview]" />
    <h2>Variables</h2>
    <div class="row">
      <ng-container [controls]="model.inputs" /><button
        command="Add variable"
        (click)="model.add()"
      ></button>
    </div>
    <ng-container [controls]="[model.rows]" />
  `,
})
export class Studio extends Page<StudioModel> {}
