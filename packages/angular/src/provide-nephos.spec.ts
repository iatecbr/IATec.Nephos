import { InjectionToken, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { mergeDefaults } from './defaults';
import { injectLabel, NPH_LABELS, withLabels } from './labels';
import { makeNephosFeature, provideNephos } from './provide-nephos';

const ORDER = new InjectionToken<string[]>('ORDER');
const step = (name: string): Provider => ({ provide: ORDER, useValue: name, multi: true });

describe('provideNephos', () => {
  it('provides the labels of withLabels', () => {
    TestBed.configureTestingModule({ providers: [provideNephos(withLabels({ closeLabel: 'Close' }))] });
    expect(TestBed.inject(NPH_LABELS)).toEqual({ closeLabel: 'Close' });
  });

  it('throws when a feature is given twice', () => {
    expect(() => provideNephos(withLabels({ closeLabel: 'Close' }), withLabels({ toastRegionLabel: 'Notifications' }))).toThrow(
      /received the feature "labels" twice/,
    );
  });

  it('applies the features in the order they are given', () => {
    TestBed.configureTestingModule({
      providers: [
        provideNephos(
          makeNephosFeature('toasts', [step('toasts')]),
          makeNephosFeature('labels', [step('labels')]),
          makeNephosFeature('dialog-defaults', [step('dialog-defaults')]),
        ),
      ],
    });
    expect(TestBed.inject(ORDER)).toEqual(['toasts', 'labels', 'dialog-defaults']);
  });
});

describe('injectLabel', () => {
  const run = <T>(fn: () => T): T => TestBed.runInInjectionContext(fn);

  it('reads a label given by withLabels', () => {
    TestBed.configureTestingModule({ providers: [provideNephos(withLabels({ closeLabel: ' Close ' }))] });
    expect(run(() => injectLabel('closeLabel', 'NphDialogController'))).toBe('Close');
  });

  it('throws in development with the name of the missing text and the service', () => {
    TestBed.configureTestingModule({ providers: [provideNephos(withLabels({ closeLabel: 'Close' }))] });
    expect(() => run(() => injectLabel('toastRegionLabel', 'NphToastController'))).toThrow(
      'NphToastController needs the label "toastRegionLabel". Add provideNephos(withLabels({ toastRegionLabel:',
    );
  });

  it('throws when provideNephos was not called at all', () => {
    expect(() => run(() => injectLabel('closeLabel', 'NphDialogController'))).toThrow(/needs the label "closeLabel"/);
  });

  it('throws on an empty label', () => {
    TestBed.configureTestingModule({ providers: [provideNephos(withLabels({ closeLabel: '  ' }))] });
    expect(() => run(() => injectLabel('closeLabel', 'NphDialogController'))).toThrow(/needs the label "closeLabel"/);
  });

  it('needs an injection context', () => {
    expect(() => injectLabel('closeLabel', 'NphDialogController')).toThrow(/NG0203/);
  });
});

describe('mergeDefaults', () => {
  const component = { size: 'default', dismissible: true, label: '' } as const;

  it('keeps the default of the component for a key the application leaves out or gives as undefined', () => {
    expect(mergeDefaults<{ size: string; dismissible: boolean; label: string }>(component, { size: 'large', label: undefined })).toEqual({
      size: 'large',
      dismissible: true,
      label: '',
    });
  });

  it('changes neither input', () => {
    const application = { dismissible: false };
    const merged = mergeDefaults<{ size: string; dismissible: boolean; label: string }>(component, application);
    expect(merged).toEqual({ size: 'default', dismissible: false, label: '' });
    expect(merged).not.toBe(component);
    expect(component.dismissible).toBe(true);
    expect(application).toEqual({ dismissible: false });
  });

  it('returns a copy of the defaults when the application gives none', () => {
    expect(mergeDefaults(component)).toEqual(component);
  });
});
