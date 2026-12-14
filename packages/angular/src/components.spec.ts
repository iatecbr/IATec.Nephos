import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { NphButton } from '@iatec/nephos/nph-button';
import type { NphTogglebutton, NphTogglebuttonChangeDetail } from '@iatec/nephos/nph-togglebutton';
import { NphButtonComponent } from '../nph-button/nph-button.component';
import { NphTogglebuttonComponent } from '../nph-togglebutton/nph-togglebutton.component';

/* The templates below have no schema: an element or a binding the directives do not declare fails to compile. */

@Component({
  imports: [NphButtonComponent],
  template: `<nph-button #save="nphButton" emphasis="outline" [severity]="severity()" [disabled]="disabled()">Save</nph-button>`,
})
class BoundButton {
  readonly severity = signal<NphButton['severity']>('danger');
  readonly disabled = signal(false);
}

@Component({
  imports: [NphButtonComponent],
  template: `<nph-button>Save</nph-button>`,
})
class UnboundButton {}

@Component({
  imports: [NphTogglebuttonComponent],
  template: `<nph-togglebutton label="Bold" (nphChange)="onChange($event)" (change)="onNativeChange()" />`,
})
class ToggleWithEvents {
  readonly details: NphTogglebuttonChangeDetail[] = [];
  nativeChanges = 0;
  onChange(event: CustomEvent<NphTogglebuttonChangeDetail>): void {
    this.details.push(event.detail);
  }
  onNativeChange(): void {
    this.nativeChanges += 1;
  }
}

@Component({
  imports: [NphTogglebuttonComponent],
  template: `<nph-togglebutton label="Bold" disabled />`,
})
class ToggleWithStaticBoolean {}

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  return fixture;
}

function host<T extends Element>(root: HTMLElement, tag: string): T {
  const element = root.querySelector(tag);
  if (element === null) throw new Error(`${tag} was not rendered`);
  return element as T;
}

describe('generated components', () => {
  let errors: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    errors = vi.spyOn(console, 'error');
  });

  afterEach(() => {
    errors.mockRestore();
  });

  it('defines the element before the directive is created', () => {
    expect(customElements.get('nph-button')).toBeDefined();
    expect(customElements.get('nph-togglebutton')).toBeDefined();
  });

  it('writes a static attribute and a property binding to the element', async () => {
    const fixture = await render(BoundButton);
    const button = host<NphButton>(fixture.nativeElement, 'nph-button');
    /* The text is the content of the button, in its default slot (DSA-166). */
    expect(button.textContent).toBe('Save');
    expect(button.emphasis).toBe('outline');
    expect(button.getAttribute('emphasis')).toBe('outline');
    expect(button.severity).toBe('danger');

    fixture.componentInstance.severity.set('secondary');
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(button.severity).toBe('secondary');
    expect(button.disabled).toBe(true);
  });

  it('exposes the typed element through exportAs', async () => {
    const fixture = await render(BoundButton);
    const directive = fixture.debugElement.children[0]?.injector.get(NphButtonComponent);
    expect(directive?.element).toBe(host<NphButton>(fixture.nativeElement, 'nph-button'));
  });

  it('writes the value to the element when the input is set, with no change detection in between', async () => {
    const fixture = await render(UnboundButton);
    const button = host<NphButton>(fixture.nativeElement, 'nph-button');
    const component = fixture.debugElement.children[0]?.injector.get(NphButtonComponent);
    expect(component).toBeDefined();
    if (component === undefined) return;
    component.severity = 'danger';
    expect(button.severity).toBe('danger');
    expect(component.severity).toBe('danger');
    component.disabled = true;
    expect(button.disabled).toBe(true);
  });
  it('writes nothing when an input is set to undefined, so the value of the element stays', async () => {
    const fixture = await render(BoundButton);
    const button = host<NphButton>(fixture.nativeElement, 'nph-button');
    const component = fixture.debugElement.children[0]?.injector.get(NphButtonComponent);
    if (component === undefined) throw new Error('the component of nph-button was not found');
    component.severity = undefined;
    expect(button.severity).toBe('danger');
    expect(errors).not.toHaveBeenCalled();
  });
  it('draws the content of the tag in the element, as a plain custom element does', async () => {
    const fixture = await render(BoundButton);
    const button = host<NphButton>(fixture.nativeElement, 'nph-button');
    expect(button.childNodes).toHaveLength(1);
    expect(button.firstChild?.nodeType).toBe(Node.TEXT_NODE);
  });
  it('leaves the default of the component when an input is not bound', async () => {
    const fixture = await render(UnboundButton);
    const button = host<NphButton>(fixture.nativeElement, 'nph-button');
    await button.updateComplete;
    expect(button.severity).toBe('primary');
    expect(button.emphasis).toBe('solid');
    expect(button.size).toBe('default');
    expect(button.shape).toBe('square');
    /* The component marks itself rendered only when every input is valid: no undefined reached it. */
    expect(button.hasAttribute('data-nph-rendered')).toBe(true);
    expect(errors).not.toHaveBeenCalled();
  });

  it('reads a static boolean attribute as true', async () => {
    const fixture = await render(ToggleWithStaticBoolean);
    const toggle = host<NphTogglebutton>(fixture.nativeElement, 'nph-togglebutton');
    expect(toggle.disabled).toBe(true);
  });

  it('emits nphChange with the detail of the component', async () => {
    const fixture = await render(ToggleWithEvents);
    const toggle = host<NphTogglebutton>(fixture.nativeElement, 'nph-togglebutton');
    await toggle.updateComplete;
    expect(toggle.hasAttribute('data-nph-rendered')).toBe(true);

    toggle.click();
    toggle.click();
    expect(fixture.componentInstance.details).toEqual([{ pressed: true }, { pressed: false }]);
    expect(errors).not.toHaveBeenCalled();
  });

  it('does not emit the event of another element that bubbles through it', async () => {
    const fixture = await render(ToggleWithEvents);
    const toggle = host<NphTogglebutton>(fixture.nativeElement, 'nph-togglebutton');
    const inner = document.createElement('span');
    toggle.append(inner);
    inner.dispatchEvent(new CustomEvent('nph-change', { bubbles: true, detail: { pressed: true } }));
    expect(fixture.componentInstance.details).toEqual([]);
  });

  it('fires a native change once', async () => {
    const fixture = await render(ToggleWithEvents);
    const toggle = host<NphTogglebutton>(fixture.nativeElement, 'nph-togglebutton');
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.nativeChanges).toBe(1);
  });

  it('stops emitting when the component is destroyed', async () => {
    const fixture = await render(ToggleWithEvents);
    const toggle = host<NphTogglebutton>(fixture.nativeElement, 'nph-togglebutton');
    const instance = fixture.componentInstance;
    fixture.destroy();
    toggle.dispatchEvent(new CustomEvent('nph-change', { detail: { pressed: true } }));
    expect(instance.details).toEqual([]);
  });
});
