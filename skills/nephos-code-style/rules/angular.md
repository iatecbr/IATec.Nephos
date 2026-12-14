# Angular
Source: the Angular style guide (https://angular.dev/style-guide). Where this file and [general.md](general.md) differ, this file wins. When a rule of the guide and the style of the file you are editing disagree, keep the style of the file: the guide itself says to prefer consistency inside a file.
Config: `config/angular/` (`.oxfmtrc.json` formats `src/**/*.html` as Angular templates).
## Files and names
- File names are `kebab-case` and match the class they hold: the class `UserProfile` is `user-profile.ts`. No `.component.ts` suffix. `filename-case` enforces the `kebab-case` letter case only; the missing suffix is by review.
- A component's TypeScript, template and styles share one name: `user-profile.ts`, `user-profile.html`, `user-profile.css`. Unit tests are `user-profile.spec.ts`, next to the code.
- Do not name a file `helpers.ts`, `utils.ts` or `common.ts`. Name it for what it holds.
- A directive selector is an attribute in `camelCase` with the application prefix: `[appTooltip]`. A component selector uses the same prefix: `app-user-profile`.
- One concept per file: one component, directive or service.
## Folders
All UI code is in `src/`, and the bootstrap is `src/main.ts`. Organize by feature area, and never by type (no top-level `components/`, `directives/`, `services/`).
```
src/app/
  core/            shell, app config, providers
  shared/          used by two or more features
  features/
    orders/
      orders-list.ts
      orders.routes.ts
      order.model.ts
      components/
        orders-table.ts
        orders-table.spec.ts
```
A complete small feature that passes the configuration is in [examples/angular.md](../examples/angular.md). The proof app `apps/angular-poc` of the Nephos repository follows the same feature layout, but it is not a model for the rest of this style: it has longer lines and a different import order. When a folder grows past what is easy to scan, split it into a sub-feature folder.
## Inside a class
- Use `inject()`, not constructor parameters.
- Order of members: injected dependencies, inputs, outputs, queries, then the rest, then methods.
- `readonly` on everything Angular sets: `input()`, `model()`, `output()` and queries.
- `protected` on a member that only the template reads. `public` is the public API of the class.
- Derive values with `computed()`. Do not recompute in the template and do not copy an input into a field.
- Use signals for state. Set `changeDetection: ChangeDetectionStrategy.OnPush`.
- Keep lifecycle hooks short: call a well-named method. Implement the hook interface (`OnInit`).
- Keep the class about presentation. Validation rules and data transformations are separate functions or services.
## Templates
- Control flow is `@if`, `@for` and `@switch`. `@for` always has `track`, with a stable id (`track order.id`), never the index.
- Use `[class.x]`, `[class]` and `[style.x]` bindings, not `ngClass` or `ngStyle`.
- Logic in a template stays simple. When it grows, move it to a `computed()`.
- No `CUSTOM_ELEMENTS_SCHEMA` with the Nephos package (see `nephos-angular`).
## Handlers
Angular's guide names a handler for what it does, not for the event: `(click)="saveOrder()"`, never `(click)="handleClick()"`. This follows the framework, so it replaces the `handle` prefix of the other frameworks. Fall back to `handleKeydown` only when one handler must dispatch on the details of an event. A boolean keeps its prefix: `isOpen`, `hasError`.
## Performance
These items come from the Angular performance documentation and the style guide's note on `ngClass`, not from the style guide's naming rules.
- Route components are lazy: `loadComponent` and `loadChildren`. The `.then()` form is rejected by the linter, so write the loader as an `async` function: `loadComponent: async () => (await import('./features/orders/orders-list')).OrdersList`.
- A heavy block below the first screen uses `@defer`.
- `OnPush` and signals, as above. No method call that does work in a template: use `computed()`.
- Images: `NgOptimizedImage` for static images.
## Checks the linter cannot do
Oxlint does not read Angular templates. In review, check: `track` on every `@for`, no `ngClass` or `ngStyle`, no logic that belongs in a `computed()`, no `ngFor` or `ngIf` (use the control flow blocks).
