"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDaysOverdue = calculateDaysOverdue;
function calculateDaysOverdue(dueDate, paidDate) {
    const due = new Date(dueDate);
    const paid = new Date(paidDate);
    const diffTime = paid.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}
//# sourceMappingURL=date.utils.js.map