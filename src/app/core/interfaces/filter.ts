export interface FilterItem {
  col: number;
  data: any;
  type: 'dropdown' | 'input' | 'checkbox' | 'radio' | 'date'| 'number' | 'radio-button';
  callbackFunction?: (value: any) => void,
  placeholder: string;
  labelText: string;
  optionFilterLabel?: string;
  // value?: AgentOperator | Sector | String;
  value?: any;
  required?: boolean;
  isObject?: boolean;
}

export interface RadioButtonItem {
  label: string;
  name: string;
  value: string;
  ngModel: string;
}
