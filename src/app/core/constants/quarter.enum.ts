export enum Quarter {
  Q1 = 'Q1',
  Q2 = 'Q2',
  Q3 = 'Q3',
  Q4 = 'Q4'
}

export enum QuarterField {
  ACHIEVEMENT_ONE = 'achievementOne',
  ACHIEVEMENT_TWO = 'achievementTwo',
  ACHIEVEMENT_THREE = 'achievementThree',
  ACHIEVEMENT_FOUR = 'achievementFour'
}

export const QUARTER_FIELD_MAPPING: { [key: string]: QuarterField } = {
  'q1': QuarterField.ACHIEVEMENT_ONE,
  'q2': QuarterField.ACHIEVEMENT_TWO,
  'q3': QuarterField.ACHIEVEMENT_THREE,
  'q4': QuarterField.ACHIEVEMENT_FOUR
};
