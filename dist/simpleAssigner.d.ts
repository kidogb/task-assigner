import { Task, TeamMember, AssignmentResult, PriorityAllocation } from './types';
/**
 * Main function: Assign tasks to team members
 */
export declare function assignTasks(newTasks: Task[], teamMembers: TeamMember[], existingTasks?: Task[], priorityConfig?: PriorityAllocation): AssignmentResult[];
/**
 * Calculate workload statistics
 */
export declare function getWorkloadStats(results: AssignmentResult[]): {
    memberName: string;
    currentHours: number;
    newHours: number;
    totalHours: number;
    taskCount: number;
}[];
/**
 * Get workload balance score (0-100%)
 */
export declare function getBalanceScore(results: AssignmentResult[]): number;
/**
 * Create task from simple data
 */
export declare function createTask(data: {
    id: string;
    title: string;
    urgency: number;
    deadline: string;
    type?: string;
    customer?: string;
}): Task;
/**
 * Create team member from simple data
 */
export declare function createTeamMember(data: {
    id: string;
    name: string;
    role?: string;
    workGroup?: string;
}): TeamMember;
/**
 * Validate priority allocation
 */
export declare function validatePriority(allocation: PriorityAllocation): {
    isValid: boolean;
    error?: string;
};
//# sourceMappingURL=simpleAssigner.d.ts.map