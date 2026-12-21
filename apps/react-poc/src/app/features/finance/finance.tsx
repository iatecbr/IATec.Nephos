import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphDashboardWithCardsAndCharts } from '@iatec/nephos-react/nph-dashboard-with-cards-and-charts';
import { NphPageHeader } from '@iatec/nephos-react/nph-page-header';
import { useMemo } from 'react';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import type { FinanceMessages } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { createInMemoryFinance, type FinanceSource } from './finance-data';
import type { TransactionForm } from './finance-form';
import { FinanceTable } from './finance-table';
import { isFinancePeriod } from './finance.model';
import { TransactionPanel } from './transaction-panel';
import { useFinanceActions } from './use-finance-actions';
import { useFinanceNotify } from './use-finance-notify';
import { useFinancePanel, useSaveTransaction, type FinancePanel } from './use-finance-panel';
import { useFinanceQuery, useFinanceSummaryView, useFinanceTableView, type FinanceQuery } from './use-finance-query';
/** The page header with the two actions: export and create. */
function FinanceHeader({ texts, onExport, onCreate }: { readonly texts: FinanceMessages; readonly onExport: () => void; readonly onCreate: () => void }) {
  const messages = useMessages();
  return (
    <NphPageHeader slot="header">
      {messages.navigation.finance}
      <span slot="subtitle">{messages.pages.financeDescription}</span>
      <NphButton slot="actions" severity="secondary" emphasis="ghost" iconStart="download" onClick={onExport}>
        {texts.export}
      </NphButton>
      <NphButton slot="actions" iconStart="plus" onClick={onCreate}>
        {texts.create}
      </NphButton>
    </NphPageHeader>
  );
}
/** The panel of the page wired to its state: it saves, closes, removes the entry being edited and reads it again. */
function FinancePanelHost(props: {
  readonly panel: FinancePanel;
  readonly onSave: (form: TransactionForm) => void;
  readonly onRemove: (id: string) => void;
}) {
  const { panel, onSave, onRemove } = props;
  return (
    <TransactionPanel
      open={panel.open}
      editing={panel.editingId !== null}
      initial={panel.form}
      state={panel.state}
      loadFailed={panel.loadFailed}
      overdue={panel.overdue}
      onSave={onSave}
      onClose={panel.close}
      onRemove={() => {
        const id = panel.editing.current;
        panel.close();
        if (id !== null) onRemove(id);
      }}
      onRetry={() => panel.editing.current !== null && void panel.loadEntry(panel.editing.current)}
    />
  );
}
/** A new period goes back to the first page and clears the selection; the same period changes nothing. */
function usePeriodChange(query: FinanceQuery): (value: string) => void {
  const { period, setPeriod, setPage, setSelected } = query;
  return (value) => {
    if (!isFinancePeriod(value) || value === period) return;
    setPeriod(value);
    setPage(1);
    setSelected([]);
  };
}
/**
 * The finance page, the block `nph-dashboard-with-cards-and-charts`: the period of the page, four indicators, three charts and, in its table
 * slot, the entries of the period in an `nph-paginated-table` with the `nph-filter-bar` in its toolbar. An entry is created and edited in an
 * `nph-edit-panel` over the table; a deleted entry can come back from the toast. A test gives its own `source`.
 */
export default function Finance({ source: given }: { readonly source?: FinanceSource }) {
  const texts = useMessages().finance;
  const source = useMemo(() => given ?? createInMemoryFinance(SIMULATED_LATENCY, texts.seed), [given, texts]);
  const query = useFinanceQuery(source);
  const notify = useFinanceNotify(texts);
  const panel = useFinancePanel(source);
  const save = useSaveTransaction(source, panel, query.refresh, notify, texts);
  const actions = useFinanceActions(source, query, notify, texts);
  const summaryView = useFinanceSummaryView(query.summary, query.period, texts);
  const tableView = useFinanceTableView(query, texts);
  const changePeriod = usePeriodChange(query);
  return (
    <>
      {/* The block measures its own width, so it gets the width of the content column up to layout/max-app. */}
      <NphDashboardWithCardsAndCharts
        style={{ display: 'block', maxInlineSize: 'var(--nph-layout-max-app)' }}
        locale="pt-BR"
        period={query.period}
        periodLabel={texts.periods.label}
        {...summaryView}
        chartTexts={texts.chartTexts}
        indicatorsLabel={texts.indicatorsLabel}
        chartsLabel={texts.chartsLabel}
        loadingLabel={texts.loading}
        errorText={texts.errorText}
        retryLabel={texts.retry}
        tableTitle={texts.table.title}
        tableDescription={texts.table.description}
        onNphPeriodChange={(event) => changePeriod(event.detail.value)}
        onNphRetry={(event) => {
          /* Every card comes from one read, so Try again on one card reads them all. */
          if (event.detail.kind === 'indicator' || event.detail.kind === 'chart') query.summary.reload();
        }}
      >
        <FinanceHeader texts={texts} onExport={() => notify(texts.toasts.exported, 'info')} onCreate={panel.openCreate} />
        <FinanceTable texts={texts} query={query} view={tableView} actions={actions} onEdit={panel.openEdit} />
      </NphDashboardWithCardsAndCharts>
      <FinancePanelHost panel={panel} onSave={(form) => void save(form)} onRemove={(id) => void actions.remove(id)} />
    </>
  );
}
