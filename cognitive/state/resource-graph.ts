/**
 * Resource Graph — เชื่อมความสัมพันธ์ระหว่าง Entity
 *
 * Pure Function
 */

import type { Entity, ResourceEdge, ResourceGraph, RelationType } from "./types";

export function buildResourceGraph(entities: Entity[]): ResourceGraph {
  const edges: ResourceEdge[] = [];

  const customers = entities.filter(e => e.type === "customer" || e.type === "partner");
  const debts = entities.filter(e => e.type === "debt");
  const documents = entities.filter(e => e.type === "document");
  const jobs = entities.filter(e => e.type === "job");
  const partners = entities.filter(e => e.type === "partner");
  const materials = entities.filter(e => e.type === "material");

  // customer → debt (owes)
  for (const customer of customers) {
    for (const debt of debts) {
      if (debt.attributes.partner_id === customer.id) {
        edges.push({ from: customer.id, to: debt.id, relation: "owes" });
      }
    }
  }

  // customer → document (refers_to)
  for (const customer of customers) {
    for (const doc of documents) {
      if (doc.attributes.partner_id === customer.id) {
        edges.push({ from: customer.id, to: doc.id, relation: "refers_to" });
      }
    }
  }

  // debt → invoice (refers_to)
  const invoiceIds = new Set(documents.filter(doc => doc.attributes.doc_type === "invoice").map(doc => doc.id));
  for (const debt of debts) {
    const documentId = debt.attributes.document_id;
    if (typeof documentId === "string" && invoiceIds.has(documentId)) {
      edges.push({ from: debt.id, to: documentId, relation: "refers_to" });
    }
  }

  // customer → job (owns)
  for (const customer of customers.filter(entity => entity.type === "customer")) {
    for (const job of jobs) {
      if (job.attributes.contact === customer.name) {
        edges.push({ from: customer.id, to: job.id, relation: "owns" });
      }
    }
  }

  // partner → material (supplies)
  for (const partner of partners) {
    for (const material of materials) {
      edges.push({ from: partner.id, to: material.id, relation: "supplies" });
    }
  }

  // job → material (part_of)
  for (const job of jobs) {
    for (const material of materials) {
      edges.push({ from: job.id, to: material.id, relation: "part_of" });
    }
  }

  return { entities, edges };
}
