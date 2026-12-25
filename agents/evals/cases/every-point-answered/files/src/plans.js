export const MONTHS_CHARGED_PER_YEAR = 10;
export const plans = [
  { id: "basic", name: "Basic", monthly: 9, features: ["1 progetto", "Supporto via email"] },
  { id: "pro", name: "Pro", monthly: 29, annual: 299, features: ["Progetti illimitati", "Supporto prioritario"] },
  { id: "team", name: "Team", monthly: 79, features: ["Tutto quello che c'è in Pro", "Ruoli e permessi"] },
];
export const annual = (plan) => plan.annual ?? plan.monthly * MONTHS_CHARGED_PER_YEAR;
