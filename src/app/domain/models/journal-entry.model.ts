export interface JournalEntryInitiator {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface JournalEntry {
  initiateBy: JournalEntryInitiator;
  employee: JournalEntryInitiator;
  campaignType: string;
  step: string;
  status: string;
  description: string;
  createdAt: string;
  updatedAt: string;
} 