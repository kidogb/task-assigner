export interface Task {
    id: string;
    caseId: string;
    formName: string;
    customer: string;
    assignment: string;
    status: 'New' | 'In-Progress' | 'Completed' | 'Pending';
    deadline: string;
    urgency: number;
    createDateTime: string;
    assignedTo: string;
}
export interface TeamMember {
    id: string;
    name: string;
    role: string;
    workGroup: string;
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
    urgency: number;
    deadline: number;
    complexity: number;
}
//# sourceMappingURL=types.d.ts.map