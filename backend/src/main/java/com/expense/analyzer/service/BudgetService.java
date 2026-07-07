package com.expense.analyzer.service;

import com.expense.analyzer.model.Budget;
import com.expense.analyzer.model.TransactionType;
import com.expense.analyzer.model.User;
import com.expense.analyzer.repository.BudgetRepository;
import com.expense.analyzer.repository.TransactionRepository;
import com.expense.analyzer.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    public User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    public List<Budget> getAllBudgets() {
        User user = getAuthenticatedUser();
        return budgetRepository.findAllByUser(user);
    }

    public List<Budget> getBudgetsByMonthAndYear(Integer month, Integer year) {
        User user = getAuthenticatedUser();
        return budgetRepository.findAllByUserAndMonthAndYear(user, month, year);
    }

    @Transactional
    public Budget createOrUpdateBudget(Budget budgetDetails) {
        User user = getAuthenticatedUser();
        
        // Check if a budget already exists for this category, month, and year
        return budgetRepository.findByUserAndCategoryAndMonthAndYear(
                user, budgetDetails.getCategory(), budgetDetails.getMonth(), budgetDetails.getYear())
                .map(existingBudget -> {
                    existingBudget.setLimitAmount(budgetDetails.getLimitAmount());
                    return budgetRepository.save(existingBudget);
                })
                .orElseGet(() -> {
                    budgetDetails.setUser(user);
                    return budgetRepository.save(budgetDetails);
                });
    }

    @Transactional
    public void deleteBudget(Long id) {
        User user = getAuthenticatedUser();
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found with id: " + id));

        if (!budget.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to delete this budget");
        }

        budgetRepository.delete(budget);
    }

    public List<Map<String, Object>> getBudgetReport(Integer month, Integer year) {
        User user = getAuthenticatedUser();
        List<Budget> budgets = budgetRepository.findAllByUserAndMonthAndYear(user, month, year);
        
        // Calculate date range for the specified month
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        
        // Get actual spending grouped by category
        List<Map<String, Object>> spendingList = transactionRepository.sumByCategoryAndTypeAndDateBetween(
                user, TransactionType.EXPENSE, startDate, endDate);
        
        Map<String, BigDecimal> spendingMap = new HashMap<>();
        for (Map<String, Object> row : spendingList) {
            String cat = (String) row.get("category");
            BigDecimal amt = (BigDecimal) row.get("amount");
            if (cat != null && amt != null) {
                spendingMap.put(cat, amt);
            }
        }
        
        List<Map<String, Object>> report = new ArrayList<>();
        for (Budget b : budgets) {
            BigDecimal spent = spendingMap.getOrDefault(b.getCategory(), BigDecimal.ZERO);
            
            Map<String, Object> item = new HashMap<>();
            item.put("id", b.getId());
            item.put("category", b.getCategory());
            item.put("limitAmount", b.getLimitAmount());
            item.put("actualSpent", spent);
            
            BigDecimal remaining = b.getLimitAmount().subtract(spent);
            item.put("remaining", remaining);
            
            double pct = 0;
            if (b.getLimitAmount().compareTo(BigDecimal.ZERO) > 0) {
                pct = spent.doubleValue() / b.getLimitAmount().doubleValue() * 100;
            }
            item.put("percentageUsed", Math.round(pct * 100.0) / 100.0);
            item.put("month", b.getMonth());
            item.put("year", b.getYear());
            
            report.add(item);
        }
        
        return report;
    }
}
