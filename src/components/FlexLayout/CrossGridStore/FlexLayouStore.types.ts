import type { TFlexLayoutItem } from "../FlexItem";

export interface TDragState {
  draggedNode?: HTMLElement;
  layoutItem: TFlexLayoutItem;
  mouseX: number;
  mouseY: number;
  offsetX: number;
  offsetY: number;
  sourceId: string;
}

export type TFlexLayoutStoreState = {
  activeDropTargetId: null | string;
  dragState: null | TDragState;
};

type TOverviewStoreActions = {
  resetStore: VoidFunction;
  setActiveCard: (activeCard: TOverviewCard) => void;
  setEventLogs: (eventLogs: TOverviewEventLog[]) => void;
  setFilterDates: (datesRange: TDatesRange) => void;
  setFilterEvents: (events: TSelectOption[]) => void;
  setFilterLocations: (locations: TreeOption[]) => void;
  setPagination: (pagination: TPagination) => void;
  setStats: (stats: TOverviewStats) => void;
  toggleArchiveFilter: (filter: TArchiveFilter) => void;
  toggleEventLog: (logId: TOverviewEventLog["id"]) => void;
  toggleLoading: (isLoading: boolean) => void;
};

export type TOverviewStore = TOverviewStoreState & TOverviewStoreActions;