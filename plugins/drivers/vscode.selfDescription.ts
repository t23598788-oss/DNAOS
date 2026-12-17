import { createDriverRuntimeContract, createDriverContextBudget, createDriverDeltaContext, createDriverWorkOrder, createDriverExecutionReadiness, type DriverDescriptor } from "./selfDescriptionFactory";

const DESCRIPTOR: DriverDescriptor = {
  driverKey: "vscode",
  targetFile: "plugins/drivers/vscode.ts",
  selfDescriptionFile: "plugins/drivers/vscode.selfDescription.ts",
  appLabel: "Code Editor Driver",
  responsibilities: [
    "search(query) — if query looks like a path, opens it via the real `code` CLI shell command; otherwise opens Cmd+P (Quick Open) and types the query",
    "click(target) — sends supported UI command/shortcut via runtime adapter",
    "type(text) — sends raw keystrokes via System Events",
    "read() — returns the current window title via System Events",
  ],
};

export function getVscodeDriverRuntimeContract() { return createDriverRuntimeContract(DESCRIPTOR); }
export function getVscodeDriverContextBudget() { return createDriverContextBudget(DESCRIPTOR); }
export function getVscodeDriverDeltaContext(previousVersionHash?: string) { return createDriverDeltaContext(DESCRIPTOR, previousVersionHash); }
export function getVscodeDriverWorkOrder() { return createDriverWorkOrder(DESCRIPTOR); }
export function getVscodeDriverExecutionReadiness() { return createDriverExecutionReadiness(DESCRIPTOR); }
