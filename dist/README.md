# Task Assignment Utils

🎯 A simple task assignment system with percentage-based priority allocation for team management.

## Features

- ✅ **Percentage-based priority** (50% urgency + 30% deadline + 20% complexity)
- ✅ **Workload balancing** with automatic distribution
- ✅ **TypeScript support** with full type safety
- ✅ **Simple function-based API** - no classes needed
- ✅ **Zero dependencies** - lightweight and fast
- ✅ **Validation built-in** - prevents configuration errors

## Installation

```bash
# NPM
npm install @your-org/task-assignment-utils

# Yarn
yarn add @your-org/task-assignment-utils
```

## Quick Start

```typescript
import { assignTasks, createTask, createTeamMember } from '@your-org/task-assignment-utils';

// Create tasks and team members
const tasks = [
  createTask({ id: '1', title: 'Fix critical bug', urgency: 95, deadline: '2024-01-25T17:00:00Z' }),
  createTask({ id: '2', title: 'Add new feature', urgency: 70, deadline: '2024-01-30T17:00:00Z' })
];

const teamMembers = [
  createTeamMember({ id: '1', name: 'Alice', role: 'Senior Dev' }),
  createTeamMember({ id: '2', name: 'Bob', role: 'Developer' })
];

// Assign tasks with priority configuration
const results = assignTasks(tasks, teamMembers, [], {
  urgency: 0.5,     // 50% - Most important
  deadline: 0.3,    // 30% - Second priority
  complexity: 0.2   // 20% - Least important
});

console.log(results);
// Each member gets balanced workload with priority-sorted tasks
```

## API Reference

### Core Functions

#### `assignTasks(newTasks, teamMembers, existingTasks?, priorityConfig?)`
Main function to assign tasks to team members.

```typescript
function assignTasks(
  newTasks: Task[],
  teamMembers: TeamMember[],
  existingTasks?: Task[],
  priorityConfig?: PriorityAllocation
): AssignmentResult[]
```

**Parameters:**
- `newTasks` - Array of new tasks to assign
- `teamMembers` - Array of team members
- `existingTasks` - (Optional) Current tasks for workload calculation
- `priorityConfig` - (Optional) Priority percentages (default: 50% urgency, 30% deadline, 20% complexity)

**Returns:** Array of assignment results with `member`, `newTasks`, and `currentTasks`

#### Utility Functions

```typescript
// Get workload statistics
getWorkloadStats(results: AssignmentResult[])

// Get balance score (0-100%)
getBalanceScore(results: AssignmentResult[]): number

// Create task from simple data
createTask(data: { id, title, urgency, deadline, type?, customer? }): Task

// Create team member from simple data  
createTeamMember(data: { id, name, role?, workGroup? }): TeamMember

// Validate priority allocation (must sum to 100%)
validatePriority(allocation: PriorityAllocation): { isValid: boolean, error?: string }
```

### Types

```typescript
interface Task {
  id: string;
  caseId: string;
  formName: string;           // Task type (affects complexity)
  customer: string;
  assignment: string;         // Task title/description
  status: 'New' | 'In-Progress' | 'Completed' | 'Pending';
  deadline: string;           // ISO format: 2024-01-22T17:00:00Z
  urgency: number;            // 0-100
  createDateTime: string;
  assignedTo: string;         // Member ID
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  workGroup: string;
}

interface PriorityAllocation {
  urgency: number;            // 0.0-1.0 (percentage)
  deadline: number;           // 0.0-1.0 (percentage)  
  complexity: number;         // 0.0-1.0 (percentage)
  // Total must equal 1.0 (100%)
}

interface AssignmentResult {
  member: TeamMember;
  newTasks: Task[];           // Newly assigned tasks
  currentTasks: Task[];       // Existing tasks
}
```

## Algorithm Details

### 🧮 **Core Algorithm: Greedy Assignment with Weighted Priority**

The system uses a **greedy algorithm** that assigns tasks one by one to achieve optimal workload distribution:

#### **Step 1: Priority Calculation**
Each task gets a priority score based on three weighted components:

```
Priority Score = (Urgency Score × Urgency%) + (Deadline Score × Deadline%) + (Complexity Score × Complexity%)
```

**Component Details:**

1. **Urgency Score** (0-1 scale):
   ```
   urgencyScore = task.urgency / 100
   ```
   - Direct conversion from 0-100 to 0-1
   - Example: urgency=95 → urgencyScore=0.95

2. **Deadline Score** (0-1 scale):
   ```
   Days until deadline → Score
   Overdue (≤0 days)   → 1.0
   Today (≤1 day)      → 0.9  
   This week (≤7 days) → 0.5
   This month (≤14)    → 0.3
   Later (>14 days)    → 0.1
   ```

3. **Complexity Score** (0-1 scale):
   ```
   complexityScore = taskComplexity / maxComplexity
   ```
   Task complexity mapping (hours):
   - Simple Form: 2h → score = 2/8 = 0.25
   - Complex Form: 8h → score = 8/8 = 1.0
   - Review Form: 4h → score = 4/8 = 0.5
   - Urgent Form: 6h → score = 6/8 = 0.75

#### **Step 2: Task Sorting**
Tasks are sorted by priority score in descending order (highest priority first).

**Example with default allocation (50%-30%-20%):**
```
Task A: urgency=95, deadline=1day, complexity=8h
→ Score = (0.95×0.5) + (0.9×0.3) + (1.0×0.2) = 0.475 + 0.27 + 0.2 = 0.945

Task B: urgency=60, deadline=7days, complexity=2h  
→ Score = (0.60×0.5) + (0.5×0.3) + (0.25×0.2) = 0.3 + 0.15 + 0.05 = 0.5

Result: Task A gets assigned first
```

#### **Step 3: Workload Calculation**
For each team member, calculate total workload (in hours):

```
Total Workload = Current Tasks Hours + New Assigned Tasks Hours + Potential Task Hours
```

#### **Step 4: Greedy Assignment**
For each task (in priority order):
1. Calculate workload for each member if this task is assigned to them
2. Assign task to member with **lowest total workload**
3. Update member's workload for next iteration

#### **Step 5: Balance Verification**
Calculate balance score to verify distribution quality:

```
Balance Score = (1 - maxDeviation/averageWorkload) × 100%

Where:
- averageWorkload = totalHours / memberCount
- maxDeviation = max(|memberWorkload - averageWorkload|)
```

**Example:**
- Alice: 10h, Bob: 9h, Carol: 8h
- Average: 9h, Max deviation: 1h
- Balance Score: (1 - 1/9) × 100% = 88.9%

### 🎯 **Algorithm Properties**

- **Time Complexity**: O(n × m + n log n)
  - n = number of tasks, m = number of team members
  - n log n for sorting tasks by priority
  - n × m for assigning each task to best member

- **Space Complexity**: O(n + m)
  - Linear space for storing tasks and member workloads

- **Optimality**: Greedy approach provides good balance but not always globally optimal
  - Prioritizes immediate workload balancing over future optimizations
  - Works well for most practical scenarios

- **Deterministic**: Same input always produces same output
  - Useful for testing and predictable behavior

### 🔧 **Configuration Examples**

**Customer Service Team (Deadline Critical):**
```typescript
{ urgency: 0.2, deadline: 0.7, complexity: 0.1 }
// 70% deadline, 20% urgency, 10% complexity
```

**R&D Team (Complexity Aware):**
```typescript
{ urgency: 0.3, deadline: 0.2, complexity: 0.5 }
// 50% complexity, 30% urgency, 20% deadline
```

**Crisis Management (Urgency Only):**
```typescript
{ urgency: 0.9, deadline: 0.05, complexity: 0.05 }
// 90% urgency, minimal other factors
```

## Usage Examples

### Basic Assignment
```typescript
import { assignTasks, createTask, createTeamMember } from '@your-org/task-assignment-utils';

const tasks = [
  createTask({ id: '1', title: 'Critical bug', urgency: 95, deadline: '2024-01-25T17:00:00Z' }),
  createTask({ id: '2', title: 'Feature request', urgency: 60, deadline: '2024-01-30T17:00:00Z' })
];

const members = [
  createTeamMember({ id: '1', name: 'Alice' }),
  createTeamMember({ id: '2', name: 'Bob' })
];

const results = assignTasks(tasks, members);
```

### Custom Priority Configuration
```typescript
// Emphasize deadline for customer-facing team
const customerServicePriority = {
  urgency: 0.2,     // 20%
  deadline: 0.7,    // 70% 
  complexity: 0.1   // 10%
};

const results = assignTasks(tasks, members, [], customerServicePriority);
```

### With Existing Workload
```typescript
const existingTasks = [
  createTask({ id: 'e1', title: 'Current work', urgency: 50, deadline: '2024-01-26T17:00:00Z' })
];
existingTasks[0].status = 'In-Progress';
existingTasks[0].assignedTo = 'alice-id';

const results = assignTasks(newTasks, members, existingTasks);
```

### Statistics and Balance
```typescript
const results = assignTasks(tasks, members);

// Get detailed workload stats
const stats = getWorkloadStats(results);
console.log(stats);
// [{ memberName: 'Alice', currentHours: 8, newHours: 6, totalHours: 14, taskCount: 3 }]

// Check balance quality
const balance = getBalanceScore(results);
console.log(`Balance: ${balance}%`); // Balance: 85.2%
```

## Development

```bash
# Install dependencies
yarn install

# Run demo
yarn demo

# Build package
yarn build:package

# Clean
yarn clean
```

## License

MIT

## Contributing

Pull requests welcome! Please ensure your code follows the existing patterns and includes appropriate tests. 