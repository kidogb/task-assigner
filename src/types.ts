export interface Task {
  id: string;
  caseId: string;
  formName: string;
  caseType: string; // Added for complexity calculation
  customer: string;
  assignment: string;
  status: 'New' | 'In-Progress' | 'Completed' | 'Pending';
  deadline: string; // ISO format: 2024-01-22T17:00:00Z
  urgency: number; // 0-100
  createDateTime: string; // ISO format: 2024-01-22T17:00:00Z
  assignedTo: string; // member-id
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  workGroup: string; // work group id
}

export interface WorkGroup {
  id: string;
  name: string;
}

export interface AssignmentResult {
  member: TeamMember;
  newTasks: Task[];
  currentTasks: Task[];
}

export interface PriorityAllocation {
  urgency: number;     // 0.0-1.0, percentage of importance for urgency
  deadline: number;    // 0.0-1.0, percentage of importance for deadline
  complexity: number;  // 0.0-1.0, percentage of importance for complexity
  // Total must equal 1.0 (100%)
} 