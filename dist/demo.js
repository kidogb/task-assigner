"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
// Create sample data
const teamMembers = [
    (0, index_1.createTeamMember)({ id: '1', name: 'Alice', role: 'Senior Dev' }),
    (0, index_1.createTeamMember)({ id: '2', name: 'Bob', role: 'Developer' }),
    (0, index_1.createTeamMember)({ id: '3', name: 'Carol', role: 'Junior Dev' })
];
const existingTasks = [
    (0, index_1.createTask)({ id: 'e1', title: 'Current bug fix', urgency: 60, deadline: '2024-01-25T17:00:00Z', type: 'Bug Fix' }),
    (0, index_1.createTask)({ id: 'e2', title: 'Documentation update', urgency: 30, deadline: '2024-01-26T17:00:00Z', type: 'Documentation' })
];
existingTasks[0].status = 'In-Progress';
existingTasks[0].assignedTo = '1'; // Alice has current work
existingTasks[1].status = 'In-Progress';
existingTasks[1].assignedTo = '2'; // Bob has current work
const newTasks = [
    (0, index_1.createTask)({ id: 'n1', title: 'Critical bug fix', urgency: 95, deadline: '2024-01-23T12:00:00Z', type: 'Urgent Form' }),
    (0, index_1.createTask)({ id: 'n2', title: 'New feature development', urgency: 80, deadline: '2024-01-28T17:00:00Z', type: 'Complex Form' }),
    (0, index_1.createTask)({ id: 'n3', title: 'UI improvement', urgency: 40, deadline: '2024-01-27T17:00:00Z', type: 'Simple Form' }),
    (0, index_1.createTask)({ id: 'n4', title: 'Code review', urgency: 30, deadline: '2024-01-29T17:00:00Z', type: 'Review Form' })
];
// Priority configuration (percentage-based)
const priorityConfig = {
    urgency: 0.5, // 50% - Urgency is most important
    deadline: 0.3, // 30% - Deadline is second priority
    complexity: 0.2 // 20% - Complexity is least important
};
function main() {
    console.log('=== SIMPLE TASK ASSIGNMENT SYSTEM ===\n');
    // Validate priority configuration
    const validation = (0, index_1.validatePriority)(priorityConfig);
    if (!validation.isValid) {
        console.error('❌ Invalid priority configuration:', validation.error);
        return;
    }
    console.log('✅ Priority Configuration:');
    console.log(`   Urgency: ${(priorityConfig.urgency * 100).toFixed(0)}%`);
    console.log(`   Deadline: ${(priorityConfig.deadline * 100).toFixed(0)}%`);
    console.log(`   Complexity: ${(priorityConfig.complexity * 100).toFixed(0)}%`);
    console.log('\n📋 Current Tasks:');
    existingTasks.forEach(task => {
        const assignedMember = teamMembers.find(m => m.id === task.assignedTo);
        console.log(`   ${task.assignment} → ${assignedMember?.name || 'Unassigned'}`);
    });
    console.log('\n🆕 New Tasks to Assign:');
    newTasks.forEach(task => {
        console.log(`   ${task.assignment} (Urgency: ${task.urgency}, Type: ${task.formName})`);
    });
    // Assign tasks
    const results = (0, index_1.assignTasks)(newTasks, teamMembers, existingTasks, priorityConfig);
    console.log('\n✅ Assignment Results:');
    results.forEach(result => {
        console.log(`\n👤 ${result.member.name}:`);
        if (result.currentTasks.length > 0) {
            console.log(`   Current: ${result.currentTasks.map(t => t.assignment).join(', ')}`);
        }
        if (result.newTasks.length > 0) {
            console.log(`   New: ${result.newTasks.map(t => t.assignment).join(', ')}`);
        }
        else {
            console.log(`   New: (none)`);
        }
    });
    // Show statistics
    const stats = (0, index_1.getWorkloadStats)(results);
    const balanceScore = (0, index_1.getBalanceScore)(results);
    console.log('\n📊 Workload Statistics:');
    console.log('Member         | Current | New | Total | Tasks');
    console.log('---------------|---------|-----|-------|-------');
    stats.forEach(stat => {
        const name = stat.memberName.padEnd(14);
        const current = stat.currentHours.toString().padStart(7);
        const newHours = stat.newHours.toString().padStart(3);
        const total = stat.totalHours.toString().padStart(5);
        const tasks = stat.taskCount.toString().padStart(5);
        console.log(`${name} | ${current}h | ${newHours}h | ${total}h | ${tasks}`);
    });
    console.log(`\n🎯 Balance Score: ${balanceScore.toFixed(1)}%`);
    console.log(balanceScore >= 70 ? '✅ Well balanced!' : '⚠️  Could be more balanced');
    console.log('\n📈 Summary:');
    console.log(`- ${newTasks.length} new tasks assigned`);
    console.log(`- ${teamMembers.length} team members`);
    console.log(`- Workload balance: ${balanceScore.toFixed(1)}%`);
    console.log('- Algorithm: Greedy assignment with percentage-based priority');
}
main();
//# sourceMappingURL=demo.js.map