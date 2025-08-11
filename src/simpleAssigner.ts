import { Task, TeamMember, AssignmentResult, PriorityAllocation } from './types';

/**
 * Simple task assignment system using functions
 */

// Default task complexity by case type (hours)
const DEFAULT_COMPLEXITY: Record<string, number> = {
  'Simple Case': 2,
  'Complex Case': 8,
  'Review Case': 4,
  'Urgent Case': 6,
  'Bug Fix': 3,
  'Feature Request': 5,
  'Documentation': 1,
  'Investigation': 6,
  'Analysis': 4,
  'Implementation': 8
};

// Precompute max complexity once (for normalization)
const MAX_COMPLEXITY = Math.max(...Object.values(DEFAULT_COMPLEXITY));

// Default priority allocation (percentage-based)
const DEFAULT_PRIORITY: PriorityAllocation = {
  urgency: 0.5,     // 50%
  deadline: 0.3,    // 30%
  complexity: 0.2   // 20%
};

/**
 * Main function: Assign tasks to team members
 */
export function assignTasks(
  newTasks: Task[],
  teamMembers: TeamMember[],
  existingTasks: Task[] = [],
  priorityConfig: PriorityAllocation = DEFAULT_PRIORITY
): AssignmentResult[] {
  // 1) Sort new tasks by priority
  const sortedTasks = sortTasksByPriority(newTasks, priorityConfig);

  // 2) Initialize results and running workloads (in hours) per member
  const results: AssignmentResult[] = teamMembers.map(member => ({
    member,
    newTasks: [],
    currentTasks: existingTasks.filter(task =>
      task.assignedTo === member.id && (task.status === 'In-Progress' || task.status === 'Pending')
    )
  }));

  const workloadByMember = new Map<string, number>();
  for (const r of results) {
    const hours = r.currentTasks.reduce((sum, t) => sum + getTaskComplexity(t.caseType), 0);
    workloadByMember.set(r.member.id, hours);
  }

  // 3) Greedy assign: always give the next task to the least-loaded member
  for (const task of sortedTasks) {
    const taskHours = getTaskComplexity(task.caseType);

    // Find member with minimal (currentWorkload + taskHours)
    let best: AssignmentResult | null = null;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const r of results) {
      const current = workloadByMember.get(r.member.id) || 0;
      const projected = current + taskHours;
      if (projected < bestScore) {
        bestScore = projected;
        best = r;
      }
    }

    if (best) {
      best.newTasks.push(task);
      task.assignedTo = best.member.id;
      workloadByMember.set(best.member.id, bestScore);
    }
  }

  return results;
}

/**
 * Sort tasks by priority score (highest first)
 */
function sortTasksByPriority(
  tasks: Task[],
  priorityConfig: PriorityAllocation
): Task[] {
  return [...tasks].sort((a, b) => {
    const scoreA = calculatePriorityScore(a, priorityConfig);
    const scoreB = calculatePriorityScore(b, priorityConfig);
    return scoreB - scoreA; // Descending order
  });
}

/**
 * Calculate priority score for a task (0-1 scale)
 */
function calculatePriorityScore(
  task: Task,
  priorityConfig: PriorityAllocation
): number {
  const urgencyScore = (task.urgency / 100) * priorityConfig.urgency;
  const deadlineScore = calculateDeadlineScore(task.deadline, task.createDateTime) * priorityConfig.deadline;
  const complexityScore = calculateComplexityScore(task.caseType) * priorityConfig.complexity;
  return urgencyScore + deadlineScore + complexityScore;
}

/**
 * Calculate deadline urgency score (0-1 scale)
 * Based on exact ratio: elapsed time / total time from creation to deadline
 */
function calculateDeadlineScore(deadline: string, createDateTime: string): number {
  const now = new Date().getTime();
  const deadlineTime = new Date(deadline).getTime();
  const createTime = new Date(createDateTime).getTime();
  
  // If overdue, maximum urgency
  if (now >= deadlineTime) return 1.0;
  
  const totalDuration = deadlineTime - createTime; // Total time window
  const elapsedTime = now - createTime;           // Time already passed
  
  // Handle edge cases to prevent negative values
  if (totalDuration <= 0) return 1.0;  // Invalid duration (deadline before/at creation)
  if (elapsedTime <= 0) return 0.0;    // Task created in future or just created
  
  const timeRatio = elapsedTime / totalDuration;  // 0.0 to 1.0
  
  // Ensure ratio is between 0 and 1 (should be already, but safety check)
  return timeRatio;
}

/**
 * Calculate complexity score (0-1 scale)
 */
function calculateComplexityScore(caseType: string): number {
  const complexity = getTaskComplexity(caseType);
  return complexity / MAX_COMPLEXITY;
}

/**
 * Get task complexity in hours based on case type
 */
function getTaskComplexity(caseType: string): number {
  return DEFAULT_COMPLEXITY[caseType] || 4; // Default 4 hours
}

// ===============================
// UTILITY FUNCTIONS
// ===============================

/**
 * Calculate workload statistics
 */
export function getWorkloadStats(results: AssignmentResult[]) {
  return results.map(result => {
    const currentHours = result.currentTasks.reduce((sum, task) =>
      sum + getTaskComplexity(task.caseType), 0);
    const newHours = result.newTasks.reduce((sum, task) =>
      sum + getTaskComplexity(task.caseType), 0);
    return {
      memberName: result.member.name,
      currentHours,
      newHours,
      totalHours: currentHours + newHours,
      taskCount: result.currentTasks.length + result.newTasks.length
    };
  });
}

/**
 * Get workload balance score (0-100%)
 */
export function getBalanceScore(results: AssignmentResult[]): number {
  if (results.length === 0) return 100;
  const workloads = results.map(result =>
    [...result.currentTasks, ...result.newTasks]
      .reduce((sum, task) => sum + getTaskComplexity(task.caseType), 0)
  );
  const totalHours = workloads.reduce((sum, hours) => sum + hours, 0);
  const avgHours = totalHours / workloads.length;
  if (avgHours === 0) return 100;
  const maxDeviation = Math.max(...workloads.map(hours => Math.abs(hours - avgHours)));
  const balanceScore = ((1 - maxDeviation / avgHours) * 100);
  return Math.max(0, Math.min(100, balanceScore));
}

/**
 * Create task from simple data
 */
export function createTask(data: {
  id: string;
  title: string;
  urgency: number;
  deadline: string;
  caseType?: string;
  customer?: string;
}): Task {
  return {
    id: data.id,
    caseId: `case-${data.id}`,
    formName: data.title, // Use title as formName for backwards compatibility
    caseType: data.caseType || 'Simple Case',
    customer: data.customer || 'Default Customer',
    assignment: data.title,
    status: 'New',
    deadline: data.deadline,
    urgency: data.urgency,
    createDateTime: new Date().toISOString(),
    assignedTo: ''
  };
}

/**
 * Create team member from simple data
 */
export function createTeamMember(data: {
  id: string;
  name: string;
  role?: string;
  workGroup?: string;
}): TeamMember {
  return {
    id: data.id,
    name: data.name,
    role: data.role || 'Developer',
    workGroup: data.workGroup || 'default'
  };
}

/**
 * Validate priority allocation
 */
export function validatePriority(allocation: PriorityAllocation): {
  isValid: boolean;
  error?: string;
} {
  const total = allocation.urgency + allocation.deadline + allocation.complexity;
  if (Math.abs(total - 1.0) > 0.001) {
    return { isValid: false, error: `Priority allocation must sum to 100%. Current: ${(total * 100).toFixed(1)}%` };
  }
  if (allocation.urgency < 0 || allocation.deadline < 0 || allocation.complexity < 0) {
    return { isValid: false, error: 'Priority values cannot be negative' };
  }
  return { isValid: true };
} 