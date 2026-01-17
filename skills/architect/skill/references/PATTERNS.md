# Architect Skill - Workflow Patterns

Common patterns for building effective multi-agent workflows with the Architect SDK.

## Pattern 1: Define Once, Resume Later

The most fundamental pattern - define an agent in one script, resume it in another to continue the conversation with full context.

### Script 1: Define and Seed

```typescript
// 01-define-agents.ts
import { Agent } from "@shlomo/architect";

// Define a planner agent with domain knowledge
const planner = await Agent.define(
  "planner",
  "You are a technical project planner. You break down complex tasks into ordered, actionable steps."
);

// Seed the agent with project context
const result = await planner.run(`
  Remember these project details:
  - Language: TypeScript with strict mode
  - Package manager: pnpm
  - Testing: Vitest
  - Code style: ESLint + Prettier
`);

console.log("Planner initialized:", result);
```

### Script 2: Resume and Continue

```typescript
// 02-plan-feature.ts
import { Agent } from "@shlomo/architect";

// Resume the planner - it remembers the project context
const planner = await Agent.resume("planner");

const plan = await planner.run(`
  Create a plan for adding user authentication to this project.
  Consider the tech stack I mentioned earlier.
`);

console.log("Implementation plan:", plan);
```

### Script 3: Iterate Further

```typescript
// 03-refine-plan.ts
import { Agent } from "@shlomo/architect";

const planner = await Agent.resume("planner");

const refinedPlan = await planner.run(`
  The auth plan looks good, but we need to add OAuth support.
  Update the plan to include Google and GitHub OAuth providers.
`);

console.log("Refined plan:", refinedPlan);
```

## Pattern 2: Parallel Queries

Run multiple independent agent queries simultaneously for improved throughput.

```typescript
import { Agent, runParallel } from "@shlomo/architect";

// Define specialized agents
const reviewer = await Agent.define(
  "reviewer",
  "You review code for bugs, security issues, and best practices."
);

const documenter = await Agent.define(
  "documenter",
  "You write clear, concise documentation for code."
);

const tester = await Agent.define(
  "tester",
  "You write comprehensive test cases for functions."
);

// Run all three in parallel
const codeSnippet = `
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
`;

const { success, results, errors } = await runParallel([
  reviewer.run(`Review this code:\n${codeSnippet}`),
  documenter.run(`Document this function:\n${codeSnippet}`),
  tester.run(`Write tests for this function:\n${codeSnippet}`),
]);

if (success) {
  const [review, docs, tests] = results;
  console.log("Code Review:", review);
  console.log("Documentation:", docs);
  console.log("Tests:", tests);
} else {
  console.error("Some queries failed:", errors);
}
```

### Continue On Error

For resilient workflows where partial results are acceptable:

```typescript
const { success, results, errors } = await runParallel(
  [
    agent1.run("Task 1"),
    agent2.run("Task 2"),
    agent3.run("Task 3"),
  ],
  { continueOnError: true }
);

// Results contains successful responses
// Errors contains any failures
console.log(`Completed ${results.length}/3 tasks`);
if (errors.length > 0) {
  console.log(`Failed tasks: ${errors.length}`);
}
```

## Pattern 3: Iterating on Scripts

Develop workflows incrementally by running, observing, and refining.

### Iteration Workflow

```bash
# Step 1: Run your script
npx tsx my-workflow.ts

# Step 2: Observe the output, decide what to change

# Step 3: Reset state if needed (for fresh start)
rm -rf ./.architect/workspaces/default

# Step 4: Edit the script and re-run
npx tsx my-workflow.ts
```

### Preserving State During Iteration

Sometimes you want to preserve agent context while iterating on the script logic:

```typescript
// Use Agent.define() with the same name - it preserves the sessionId
const agent = await Agent.define(
  "my-agent",
  "Updated system prompt with better instructions."  // Changed!
);

// The agent remembers prior conversation but uses the new prompt
const result = await agent.run("Continue from where we left off.");
```

### Fresh Start Pattern

For completely fresh iterations:

```bash
# One-liner: reset and run
rm -rf ./.architect/workspaces/default && npx tsx my-workflow.ts
```

## Pattern 4: Multi-Agent Pipelines

Chain multiple agents together where each agent's output feeds the next.

```typescript
import { Agent } from "@shlomo/architect";

// Define specialized agents
const analyst = await Agent.define(
  "analyst",
  "You analyze requirements and identify key technical considerations."
);

const architect = await Agent.define(
  "architect",
  "You design system architectures based on technical analysis."
);

const implementer = await Agent.define(
  "implementer",
  "You write clean, production-ready code based on architectural designs."
);

// Pipeline: Analyst → Architect → Implementer
const requirements = "Build a rate limiter for our API endpoints";

const analysis = await analyst.run(`Analyze these requirements: ${requirements}`);
console.log("Analysis:", analysis);

const design = await architect.run(`
  Based on this analysis, design the system architecture:
  ${analysis}
`);
console.log("Architecture:", design);

const implementation = await implementer.run(`
  Implement this architecture in TypeScript:
  ${design}
`);
console.log("Implementation:", implementation);
```

## Pattern 5: Workspace Isolation

Use different workspaces to maintain separate agent contexts for different tasks.

```typescript
// feature-auth.ts - Work on authentication feature
process.env.ARCHITECT_WORKSPACE_KEY = "feature-auth";

import { Agent } from "@shlomo/architect";

const planner = await Agent.define("planner", "You plan authentication features.");
// State saved to: .architect/workspaces/feature-auth/session.json
```

```typescript
// feature-api.ts - Work on API feature (separate context)
process.env.ARCHITECT_WORKSPACE_KEY = "feature-api";

import { Agent } from "@shlomo/architect";

const planner = await Agent.define("planner", "You plan API endpoints.");
// State saved to: .architect/workspaces/feature-api/session.json
```

Or from the command line:

```bash
# Different workspaces for different branches
ARCHITECT_WORKSPACE_KEY=main npx tsx plan-release.ts
ARCHITECT_WORKSPACE_KEY=feature-x npx tsx plan-feature.ts
```

## Pattern 6: Prompt Templating

Build reusable prompt templates for consistent agent interactions.

```typescript
import { Agent } from "@shlomo/architect";

// Prompt template function
function codeReviewPrompt(code: string, focus: string[]): string {
  return `
Review the following code, focusing on:
${focus.map(f => `- ${f}`).join("\n")}

Code:
\`\`\`
${code}
\`\`\`

Provide specific, actionable feedback.
  `.trim();
}

const reviewer = await Agent.define(
  "code-reviewer",
  "You are an expert code reviewer. Be specific and constructive."
);

// Use the template
const feedback = await reviewer.run(
  codeReviewPrompt(
    myCode,
    ["security vulnerabilities", "performance issues", "code clarity"]
  )
);
```

## Pattern 7: Agent Specialization

Create agents with complementary specializations that work together.

```typescript
import { Agent } from "@shlomo/architect";

// Security-focused agent
const securityReviewer = await Agent.define(
  "security-reviewer",
  `You are a security expert. Focus exclusively on:
  - SQL injection
  - XSS vulnerabilities
  - Authentication flaws
  - Sensitive data exposure
  - OWASP Top 10 issues`
);

// Performance-focused agent
const perfReviewer = await Agent.define(
  "perf-reviewer",
  `You are a performance expert. Focus exclusively on:
  - Time complexity
  - Space complexity
  - Database query efficiency
  - Memory leaks
  - Caching opportunities`
);

// Run both reviews
const code = readFileSync("./src/api/users.ts", "utf-8");

const [securityIssues, perfIssues] = await Promise.all([
  securityReviewer.run(`Review this code for security issues:\n${code}`),
  perfReviewer.run(`Review this code for performance issues:\n${code}`),
]);
```

## Best Practices

### 1. Use Descriptive Agent Names

```typescript
// Good - clear purpose
await Agent.define("api-code-reviewer", "...");
await Agent.define("frontend-planner", "...");

// Avoid - vague names
await Agent.define("agent1", "...");
await Agent.define("helper", "...");
```

### 2. Keep System Prompts Focused

```typescript
// Good - specific role
await Agent.define(
  "sql-optimizer",
  "You optimize SQL queries for PostgreSQL. Focus on index usage, query plans, and join efficiency."
);

// Avoid - too broad
await Agent.define(
  "helper",
  "You help with everything."
);
```

### 3. Seed Context Early

```typescript
// First interaction seeds the context
const agent = await Agent.define("project-expert", "...");
await agent.run(`
  Project context:
  - Repository: my-app
  - Language: TypeScript
  - Framework: Next.js
  - Database: PostgreSQL

  Remember this for our conversation.
`);

// Subsequent calls can reference this context
await agent.run("What testing framework would you recommend for this project?");
```

### 4. Handle Errors Gracefully

```typescript
try {
  const result = await agent.run(prompt);
  console.log(result);
} catch (error) {
  if (error.message.includes("not found")) {
    // Agent doesn't exist - define it first
    const newAgent = await Agent.define(agentName, systemPrompt);
    const result = await newAgent.run(prompt);
    console.log(result);
  } else {
    throw error;
  }
}
```
