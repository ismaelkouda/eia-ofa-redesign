export interface EmployeeStatisticsCard {
  legend: string;
  count: number;
  taux: number;
  cardBgColor: string;
  cardBorderColor: string;
  legendColor: string;
  countColor: string;
}

export const MOCK_N1_STATISTICS: EmployeeStatisticsCard[] = [
  {
    legend: 'Total',
    count: 10,
    taux: 100,
    cardBgColor: '#ffffff',
    cardBorderColor: '#000000',
    legendColor: '#000000',
    countColor: '#000000',
  },
  {
    legend: 'Initialisés',
    count: 2,
    taux: 20,
    cardBgColor: '#2d3436',
    cardBorderColor: '#9e9e9e',
    legendColor: '#fff',
    countColor: '#fff',
  },
  {
    legend: 'Fixés',
    count: 2,
    taux: 20,
    cardBgColor: '#42A5F5',
    cardBorderColor: '#42A5F5',
    legendColor: '#ffffff',
    countColor: '#ffffff',
  },
  {
    legend: 'Revus',
    count: 2,
    taux: 20,
    cardBgColor: '#7986cb',
    cardBorderColor: '#5c6bc0',
    legendColor: '#ffffff',
    countColor: '#ffffff',
  },
  {
    legend: 'Acceptées',
    count: 1,
    taux: 10,
    cardBgColor: '#048C04',
    cardBorderColor: '#048C04',
    legendColor: '#ffffff',
    countColor: '#ffffff',
  },
  {
    legend: 'Validées',
    count: 1,
    taux: 10,
    cardBgColor: '#00936e',
    cardBorderColor: '#00936e',
    legendColor: '#ffffff',
    countColor: '#ffffff',
  },
  {
    legend: 'Approuvées',
    count: 2,
    taux: 20,
    cardBgColor: '#673ab7',
    cardBorderColor: '#673ab7',
    legendColor: '#ffffff',
    countColor: '#ffffff',
  },
];
