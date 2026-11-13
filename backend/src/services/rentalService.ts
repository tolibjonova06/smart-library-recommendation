import { Rental, UserRole } from '../types';

export const calculateDueDate = (borrowDate: Date, role: UserRole): Date => {
  const daysToAdd = role === 'TEACHER' ? 30 : 14;
  const dueDate = new Date(borrowDate);
  dueDate.setDate(dueDate.getDate() + daysToAdd);
  return dueDate;
};

export const checkIsOverdue = (rental: Rental): boolean => {
  if (rental.status === 'RETURNED' || rental.returnDate) {
    return false;
  }
  const today = new Date();
  return today > new Date(rental.dueDate);
};