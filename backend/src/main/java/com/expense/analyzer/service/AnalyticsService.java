package com.expense.analyzer.service;

import com.expense.analyzer.model.Transaction;
import com.expense.analyzer.model.TransactionType;
import com.expense.analyzer.model.User;
import com.expense.analyzer.repository.TransactionRepository;
import com.expense.analyzer.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    public User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    public Map<String, Object> getFinancialSummary(Integer month, Integer year) {
        User user = getAuthenticatedUser();
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        BigDecimal totalIncome = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
                user, TransactionType.INCOME, startDate, endDate);
        BigDecimal totalExpense = transactionRepository.sumAmountByUserAndTypeAndDateBetween(
                user, TransactionType.EXPENSE, startDate, endDate);

        if (totalIncome == null) totalIncome = BigDecimal.ZERO;
        if (totalExpense == null) totalExpense = BigDecimal.ZERO;

        BigDecimal netSavings = totalIncome.subtract(totalExpense);
        BigDecimal savingsRate = BigDecimal.ZERO;
        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = netSavings.multiply(new BigDecimal(100))
                    .divide(totalIncome, 2, RoundingMode.HALF_UP);
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalIncome", totalIncome);
        summary.put("totalExpense", totalExpense);
        summary.put("netSavings", netSavings);
        summary.put("savingsRate", savingsRate);
        summary.put("month", month);
        summary.put("year", year);

        return summary;
    }

    public List<Map<String, Object>> getCategoryDistribution(Integer month, Integer year) {
        User user = getAuthenticatedUser();
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        List<Map<String, Object>> rawDist = transactionRepository.sumByCategoryAndTypeAndDateBetween(
                user, TransactionType.EXPENSE, startDate, endDate);

        // Map values to standard formats
        return rawDist.stream().map(row -> {
            Map<String, Object> formatted = new HashMap<>();
            formatted.put("category", row.get("category"));
            formatted.put("amount", row.get("amount"));
            return formatted;
        }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getMonthlyTrends(int limitMonths) {
        User user = getAuthenticatedUser();
        List<Transaction> transactions = transactionRepository.findAllByUserOrderByTransactionDateDesc(user);

        // Group by YearMonth string (e.g. "2026-06")
        Map<String, List<Transaction>> grouped = transactions.stream()
                .collect(Collectors.groupingBy(t -> {
                    LocalDate d = t.getTransactionDate();
                    return String.format("%d-%02d", d.getYear(), d.getMonthValue());
                }));

        List<Map<String, Object>> trends = new ArrayList<>();
        grouped.forEach((key, list) -> {
            BigDecimal income = list.stream()
                    .filter(t -> t.getType() == TransactionType.INCOME)
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal expense = list.stream()
                    .filter(t -> t.getType() == TransactionType.EXPENSE)
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Map<String, Object> monthTrend = new HashMap<>();
            monthTrend.put("month", key);
            monthTrend.put("income", income);
            monthTrend.put("expense", expense);
            monthTrend.put("savings", income.subtract(expense));
            trends.add(monthTrend);
        });

        // Sort chronologically
        trends.sort(Comparator.comparing(m -> (String) m.get("month")));
        
        // Limit details
        if (trends.size() > limitMonths) {
            return trends.subList(trends.size() - limitMonths, trends.size());
        }
        return trends;
    }

    public List<Map<String, Object>> getAnomalyAlerts() {
        User user = getAuthenticatedUser();
        List<Transaction> transactions = transactionRepository.findAllByUserOrderByTransactionDateDesc(user);
        
        // Group expenses by category
        Map<String, List<Transaction>> expensesByCategory = transactions.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(Transaction::getCategory));

        List<Map<String, Object>> alerts = new ArrayList<>();

        expensesByCategory.forEach((category, list) -> {
            if (list.size() < 3) return; // Need at least 3 transactions to calculate a meaningful average

            // Calculate average amount excluding the most recent transaction
            double average = list.stream()
                    .skip(1) // skip the newest one to test it
                    .mapToDouble(t -> t.getAmount().doubleValue())
                    .average()
                    .orElse(0.0);

            if (average <= 0) return;

            Transaction newest = list.get(0);
            double newestAmt = newest.getAmount().doubleValue();

            // Threshold: if transaction is 2.5x greater than average
            if (newestAmt > average * 2.5) {
                Map<String, Object> alert = new HashMap<>();
                alert.put("id", newest.getId());
                alert.put("category", category);
                alert.put("date", newest.getTransactionDate());
                alert.put("amount", newest.getAmount());
                alert.put("average", BigDecimal.valueOf(average).setScale(2, RoundingMode.HALF_UP));
                alert.put("multiplier", Math.round((newestAmt / average) * 10.0) / 10.0);
                alert.put("message", String.format(
                        "Alert: Unusual spending of %s detected in '%s' on %s. This is %s times higher than your average (%s)!",
                        newest.getAmount(), category, newest.getTransactionDate(),
                        Math.round((newestAmt / average) * 10.0) / 10.0,
                        BigDecimal.valueOf(average).setScale(2, RoundingMode.HALF_UP)
                ));
                alerts.add(alert);
            }
        });

        return alerts;
    }

    public Map<String, Object> getForecastNextMonth() {
        User user = getAuthenticatedUser();
        List<Map<String, Object>> monthlyTrends = getMonthlyTrends(6);
        
        BigDecimal predictedExpense = BigDecimal.ZERO;
        BigDecimal predictedIncome = BigDecimal.ZERO;
        
        if (monthlyTrends.isEmpty()) {
            Map<String, Object> forecast = new HashMap<>();
            forecast.put("predictedExpense", predictedExpense);
            forecast.put("predictedIncome", predictedIncome);
            forecast.put("confidence", "Low (No historical data)");
            return forecast;
        }

        // Apply a simple 3-month moving average of income and expense
        int count = 0;
        BigDecimal sumExpense = BigDecimal.ZERO;
        BigDecimal sumIncome = BigDecimal.ZERO;

        for (int i = monthlyTrends.size() - 1; i >= 0 && count < 3; i--) {
            Map<String, Object> monthTrend = monthlyTrends.get(i);
            sumExpense = sumExpense.add((BigDecimal) monthTrend.get("expense"));
            sumIncome = sumIncome.add((BigDecimal) monthTrend.get("income"));
            count++;
        }

        if (count > 0) {
            predictedExpense = sumExpense.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
            predictedIncome = sumIncome.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
        }

        Map<String, Object> forecast = new HashMap<>();
        forecast.put("predictedExpense", predictedExpense);
        forecast.put("predictedIncome", predictedIncome);
        
        String confidence = "Medium";
        if (monthlyTrends.size() >= 5) {
            confidence = "High";
        } else if (monthlyTrends.size() < 3) {
            confidence = "Low";
        }
        forecast.put("confidence", confidence);
        forecast.put("historicalMonthsEvaluated", monthlyTrends.size());

        return forecast;
    }
}
