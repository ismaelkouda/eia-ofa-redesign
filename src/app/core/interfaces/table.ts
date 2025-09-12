export interface ColumnDefinition {
  field: string;
  header: string;
  width?: string;
  isBadge?: boolean;
  centerAlign?: boolean;
  isButton?: boolean;
  isDoubleButton?: boolean;
  displayWithPlanification?: boolean;
  alert?: string;
  textMd?: boolean;
  viewFunction?: (data: any) => void;
  affectFunction?: (data: any) => void;
  displayFields?: string[];
  formatter?: (value: any) => any;
}

export interface ActionButton {
  label: string;
  icon: string;
  disabled?: boolean;
  isDisabled?: boolean;
  styleClass: string;
  action: string;
  show?: (item: any) => boolean;
}

export interface TableActionButton {
  label?: string;
  icon?: string;
  styleClass?: string;
  tooltipLabel?: string;
  disabled?: boolean;
  callback: (row?: any) => void | Promise<any>;
}
