import { 
  assignTasks, 
  getWorkloadStats, 
  getBalanceScore,
  createTask, 
  createTeamMember,
  validatePriority,
  Task, 
  TeamMember, 
  PriorityAllocation 
} from './index';

// Helper function to create deadlines within realistic timeframes
function createDeadline(hoursFromNow: number): string {
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hoursFromNow);
  return deadline.toISOString();
}

// Create sample data
const teamMembers: TeamMember[] = [
  createTeamMember({ id: '1', name: 'Alice', role: 'Senior Dev' }),
  createTeamMember({ id: '2', name: 'Bob', role: 'Developer' }),
  createTeamMember({ id: '3', name: 'Carol', role: 'Junior Dev' })
];

const existingTasks: Task[] = [
  createTask({ 
    id: 'e1', 
    title: 'Current bug fix', 
    urgency: 60, 
    deadline: createDeadline(30), // 30 hours from now
    caseType: 'Bug Fix' 
  }),
  createTask({ 
    id: 'e2', 
    title: 'Documentation update', 
    urgency: 30, 
    deadline: createDeadline(40), // 40 hours from now
    caseType: 'Documentation' 
  })
];
existingTasks[0].status = 'In-Progress';
existingTasks[0].assignedTo = '1'; // Alice has current work
existingTasks[1].status = 'In-Progress';
existingTasks[1].assignedTo = '2'; // Bob has current work

const newTasks: Task[] = [
  createTask({ 
    id: 'n1', 
    title: 'Critical bug fix', 
    urgency: 95, 
    deadline: createDeadline(8), // 8 hours from now - very urgent
    caseType: 'Urgent Case' 
  }),
  createTask({ 
    id: 'n2', 
    title: 'New feature development', 
    urgency: 80, 
    deadline: createDeadline(45), // 45 hours from now
    caseType: 'Complex Case' 
  }),
  createTask({ 
    id: 'n3', 
    title: 'UI improvement', 
    urgency: 40, 
    deadline: createDeadline(35), // 35 hours from now
    caseType: 'Simple Case' 
  }),
  createTask({ 
    id: 'n4', 
    title: 'Code review', 
    urgency: 30, 
    deadline: createDeadline(48), // 48 hours from now
    caseType: 'Review Case' 
  })
];

// Priority configuration (percentage-based)
const priorityConfig: PriorityAllocation = {
  urgency: 0.5,     // 50% - Urgency is most important
  deadline: 0.3,    // 30% - Deadline is second priority
  complexity: 0.2   // 20% - Complexity is least important
};

function main() {
  console.log('=== SIMPLE TASK ASSIGNMENT SYSTEM ===\n');

  // Validate priority configuration
  const validation = validatePriority(priorityConfig);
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
    const hoursUntilDeadline = Math.round((new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60));
    console.log(`   ${task.assignment} (Urgency: ${task.urgency}, Type: ${task.caseType}, Deadline: ${hoursUntilDeadline}h)`);
  });

  // Assign tasks
  const results = assignTasks(newTasks, teamMembers, existingTasks, priorityConfig);

  console.log('\n✅ Assignment Results:');
  results.forEach(result => {
    console.log(`\n👤 ${result.member.name}:`);
    
    if (result.currentTasks.length > 0) {
      console.log(`   Current: ${result.currentTasks.map(t => t.assignment).join(', ')}`);
    }
    
    if (result.newTasks.length > 0) {
      console.log(`   New: ${result.newTasks.map(t => t.assignment).join(', ')}`);
    } else {
      console.log(`   New: (none)`);
    }
  });

  // Show statistics
  const stats = getWorkloadStats(results);
  const balanceScore = getBalanceScore(results);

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
  console.log('- Deadline window: Optimized for 2-day typical deadlines');
}

main(); 