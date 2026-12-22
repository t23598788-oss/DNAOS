import { createDriverRuntimeContract, createDriverContextBudget, createDriverDeltaContext, createDriverWorkOrder, createDriverExecutionReadiness, type DriverDescriptor } from "./selfDescriptionFactory";

const DESCRIPTOR: DriverDescriptor = {
  driverKey: "maps",
  targetFile: "plugins/drivers/maps.ts",
  selfDescriptionFile: "plugins/drivers/maps.selfDescription.ts",
  appLabel: "Maps Driver",
  responsibilities: [
    "search(query) — opens a map search URL via shared runtime helper",
    "click(target) — 'url:<url>' opens that URL directly",
    "type(text) — sends raw keystrokes via System Events",
    "read() — returns active browser tab URL via runtime adapter",
  ],
};

export function getMapsDriverRuntimeContract() { return createDriverRuntimeContract(DESCRIPTOR); }
export function getMapsDriverContextBudget() { return createDriverContextBudget(DESCRIPTOR); }
export function getMapsDriverDeltaContext(previousVersionHash?: string) { return createDriverDeltaContext(DESCRIPTOR, previousVersionHash); }
export function getMapsDriverWorkOrder() { return createDriverWorkOrder(DESCRIPTOR); }
export function getMapsDriverExecutionReadiness() { return createDriverExecutionReadiness(DESCRIPTOR); }
