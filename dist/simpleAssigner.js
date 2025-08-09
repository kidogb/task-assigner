"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignTasks = assignTasks;
exports.getWorkloadStats = getWorkloadStats;
exports.getBalanceScore = getBalanceScore;
exports.createTask = createTask;
exports.createTeamMember = createTeamMember;
exports.validatePriority = validatePriority;
/**
 * Simple task assignment system using functions
 */
// Default task complexity (hours)
const DEFAULT_COMPLEXITY = {
    'Simple Form': 2,
    'Complex Form': 8,
    'Review Form': 4,
    'Urgent Form': 6,
    'Bug Fix': 3,
    'Feature Request': 5,
    'Documentation': 1
};
// Default priority allocation (percentage-based)
const DEFAULT_PRIORITY = {
    urgency: 0.5, // 50%
    deadline: 0.3, // 30%
    complexity: 0.2 // 20%
};
/**
 * Main function: Assign tasks to team members
 */
function assignTasks(newTasks, teamMembers, existingTasks = [], priorityConfig = DEFAULT_PRIORITY) {
    // 1. Sort new tasks by priority
    const sortedTasks = sortTasksByPriority(newTasks, priorityConfig);
    // 2. Initialize results
    const results = teamMembers.map(member => ({
        member,
        newTasks: [],
        currentTasks: existingTasks.filter(task => task.assignedTo === member.id && (task.status === 'In-Progress' || task.status === 'Pending'))
    }));
    // 3. Assign each task to the member with lowest workload
    for (const task of sortedTasks) {
        const bestMember = findBestMember(results, task);
        if (bestMember) {
            bestMember.newTasks.push(task);
            task.assignedTo = bestMember.member.id;
        }
    }
    return results;
}
/**
 * Sort tasks by priority score (highest first)
 */
function sortTasksByPriority(tasks, priorityConfig) {
    return [...tasks].sort((a, b) => {
        const scoreA = calculatePriorityScore(a, priorityConfig);
        const scoreB = calculatePriorityScore(b, priorityConfig);
        return scoreB - scoreA; // Descending order
    });
}
/**
 * Calculate priority score for a task (0-1 scale)
 */
function calculatePriorityScore(task, priorityConfig) {
    // Urgency score (0-100 → 0-1)
    const urgencyScore = (task.urgency / 100) * priorityConfig.urgency;
    // Deadline score (closer = higher score)
    const deadlineScore = calculateDeadlineScore(task.deadline) * priorityConfig.deadline;
    // Complexity score (more complex = higher score)
    const complexityScore = calculateComplexityScore(task.formName) * priorityConfig.complexity;
    return urgencyScore + deadlineScore + complexityScore;
}
/**
 * Calculate deadline urgency score (0-1 scale)
 */
function calculateDeadlineScore(deadline) {
    const now = new Date().getTime();
    const deadlineTime = new Date(deadline).getTime();
    const daysDiff = (deadlineTime - now) / (1000 * 60 * 60 * 24);
    if (daysDiff <= 0)
        return 1.0; // Overdue
    if (daysDiff <= 1)
        return 0.9; // Due today/tomorrow
    if (daysDiff <= 3)
        return 0.7; // Due this week
    if (daysDiff <= 7)
        return 0.5; // Due next week
    if (daysDiff <= 14)
        return 0.3; // Due this month
    return 0.1; // Due later
}
/**
 * Calculate complexity score (0-1 scale)
 */
function calculateComplexityScore(formName) {
    const complexity = getTaskComplexity(formName);
    const maxComplexity = Math.max(...Object.values(DEFAULT_COMPLEXITY));
    return complexity / maxComplexity;
}
/**
 * Get task complexity in hours
 */
function getTaskComplexity(formName) {
    return DEFAULT_COMPLEXITY[formName] || 4; // Default 4 hours
}
/**
 * Find the best member to assign a task (lowest workload)
 */
function findBestMember(results, task) {
    if (results.length === 0)
        return null;
    let bestMember = results[0];
    let lowestWorkload = calculateMemberTotalWorkload(bestMember, task);
    for (let i = 1; i < results.length; i++) {
        const member = results[i];
        const workload = calculateMemberTotalWorkload(member, task);
        if (workload < lowestWorkload) {
            lowestWorkload = workload;
            bestMember = member;
        }
    }
    return bestMember;
}
/**
 * Calculate total workload for a member (current + new + potential task)
 */
function calculateMemberTotalWorkload(result, potentialTask) {
    let totalHours = 0;
    // Add current tasks
    result.currentTasks.forEach(task => {
        totalHours += getTaskComplexity(task.formName);
    });
    // Add new assigned tasks
    result.newTasks.forEach(task => {
        totalHours += getTaskComplexity(task.formName);
    });
    // Add potential task
    if (potentialTask) {
        totalHours += getTaskComplexity(potentialTask.formName);
    }
    return totalHours;
}
// ===============================
// UTILITY FUNCTIONS
// ===============================
/**
 * Calculate workload statistics
 */
function getWorkloadStats(results) {
    return results.map(result => {
        const currentHours = result.currentTasks.reduce((sum, task) => sum + getTaskComplexity(task.formName), 0);
        const newHours = result.newTasks.reduce((sum, task) => sum + getTaskComplexity(task.formName), 0);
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
function getBalanceScore(results) {
    if (results.length === 0)
        return 100;
    const workloads = results.map(result => calculateMemberTotalWorkload(result));
    const totalHours = workloads.reduce((sum, hours) => sum + hours, 0);
    const avgHours = totalHours / workloads.length;
    if (avgHours === 0)
        return 100;
    const maxDeviation = Math.max(...workloads.map(hours => Math.abs(hours - avgHours)));
    const balanceScore = ((1 - maxDeviation / avgHours) * 100);
    return Math.max(0, Math.min(100, balanceScore));
}
/**
 * Create task from simple data
 */
function createTask(data) {
    return {
        id: data.id,
        caseId: `case-${data.id}`,
        formName: data.type || 'Simple Form',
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
function createTeamMember(data) {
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
function validatePriority(allocation) {
    const total = allocation.urgency + allocation.deadline + allocation.complexity;
    if (Math.abs(total - 1.0) > 0.001) {
        return {
            isValid: false,
            error: `Priority allocation must sum to 100%. Current: ${(total * 100).toFixed(1)}%`
        };
    }
    if (allocation.urgency < 0 || allocation.deadline < 0 || allocation.complexity < 0) {
        return {
            isValid: false,
            error: 'Priority values cannot be negative'
        };
    }
    return { isValid: true };
}
//# sourceMappingURL=simpleAssigner.js.map