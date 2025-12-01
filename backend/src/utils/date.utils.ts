/**
 * Calcule le nombre de jours de retard entre la date d'échéance et la date de paiement.
 * Si positif : Retard.
 * Si négatif ou zéro : Payé à l'avance ou à temps.
 */
export function calculateDaysOverdue(dueDate: Date | string, paidDate: Date | string): number {
  const due = new Date(dueDate);
  const paid = new Date(paidDate);
  
  // Différence en millisecondes
  const diffTime = paid.getTime() - due.getTime();
  
  // Conversion en jours (1000ms * 60s * 60min * 24h)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}