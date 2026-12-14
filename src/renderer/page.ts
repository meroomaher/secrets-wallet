import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  Type,
  signal,
} from "@angular/core";

export interface PageModel {
  failure: () => void;
  dispose?: () => void;
}
export class Page<M extends PageModel> {
  model!: M;
  readonly busy = signal(false);
  async perform(action: () => unknown) {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await action();
    } catch {
      this.model.failure();
    } finally {
      this.busy.set(false);
    }
  }
}
export function registerPage<M extends PageModel>(
  app: Promise<ApplicationRef>,
  name: string,
  component: Type<Page<M>>,
) {
  customElements.define(
    name,
    class extends HTMLElement {
      model!: M;
      private ref?: ComponentRef<Page<M>>;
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
        this.ref?.destroy();
        this.ref = undefined;
        this.model.dispose?.();
      }
    },
  );
}
